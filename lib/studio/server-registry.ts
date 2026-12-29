import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const ENGINE_A_BASE = 'https://api.anam.ai/v1';
const ENGINE_B_BASE = 'https://tavusapi.com/v2';

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;

interface RawStudioManifest {
  slug: string;
  active?: boolean;
  provider: 'anam' | 'tavus';
  agent_name: string;
  business_name: string;
  role_title?: string;
  purpose?: string;
  enabled_modules?: string[];
  module_config?: Record<string, string>;
  persona_id?: string;
  pal_id?: string;
  require_limited_perception?: boolean;
  tavus_prompt_sha256?: string;
  tavus_crm_url_sha256?: string;
}

export type StudioSessionPayload =
  | {
      transport: 'stream';
      token: string;
      agentName: string;
      capabilities: {
        vision: false;
      };
    }
  | {
      transport: 'room';
      roomId: string;
      roomUrl: string;
      roomToken: string;
      agentName: string;
      maxDurationSeconds: number;
      capabilities: {
        vision: boolean;
      };
    };

export class StudioSessionError extends Error {
  readonly status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.status = status;
  }
}

function cleanEnv(name: string): string {
  return String(process.env[name] ?? '')
    .trim()
    .replace(/^(?:\uFEFF|\u00EF\u00BB\u00BF)+/, '')
    .replace(/(?:\\r|\\n)+$/, '')
    .trim();
}

function sha256(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function isPresent(value: unknown): boolean {
  if (!value) return false;
  if (typeof value !== 'object') return true;
  return Object.keys(value as Record<string, unknown>).length > 0;
}

const INACTIVE_PERCEPTION_DEFAULTS: Record<string, unknown> = {
  visual_tools: [],
  audio_tools: [],
  screen_tools: [],
  perception_tools: [],
  audio_awareness_queries: [],
  screen_awareness_queries: [],
  perception_analysis_queries: [],
  ambient_awareness_queries: [],
  visual_awareness_queries: [],
  visual_tool_prompt: '',
  audio_tool_prompt: '',
  screen_tool_prompt: '',
  perception_tool_prompt: '',
  tool_prompt: '',
};

export async function loadStudioManifest(slug: string): Promise<RawStudioManifest | null> {
  if (typeof slug !== 'string' || !SLUG_RE.test(slug)) return null;
  const manifestPath = path.join(process.cwd(), 'config', 'studio', 'agents', `${slug}.json`);
  try {
    const raw = await readFile(manifestPath, 'utf8');
    const parsed = JSON.parse(raw) as RawStudioManifest;
    if (!parsed || parsed.slug !== slug || parsed.active === false) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function engineAFetch<T = Record<string, unknown>>(
  pathname: string,
  apiKey: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const response = await fetch(`${ENGINE_A_BASE}${pathname}`, {
    method: options.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: AbortSignal.timeout(10_000),
    cache: 'no-store',
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data || typeof data !== 'object') {
    throw new StudioSessionError('Live studio session could not be initialized right now.', response.status >= 400 && response.status < 600 ? response.status : 502);
  }
  return data as T;
}

async function engineBFetch<T = Record<string, unknown>>(
  pathname: string,
  apiKey: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const response = await fetch(`${ENGINE_B_BASE}${pathname}`, {
    method: options.method ?? 'GET',
    headers: {
      'x-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: AbortSignal.timeout(9_000),
    cache: 'no-store',
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data || typeof data !== 'object') {
    throw new StudioSessionError('Live studio room could not be initialized right now.', response.status >= 400 && response.status < 600 ? response.status : 502);
  }
  return data as T;
}

async function verifyEngineBProfile(
  manifest: RawStudioManifest,
  profileId: string,
  apiKey: string,
): Promise<{ profile: Record<string, unknown> }> {
  const profile = await engineBFetch<Record<string, unknown>>(
    `/pals/${encodeURIComponent(profileId)}`,
    apiKey,
  );
  const actualId = String(profile.pal_id ?? profile.id ?? '');
  if (actualId !== profileId || !Array.isArray(profile.tool_ids)) {
    throw new StudioSessionError('Studio room verification failed.', 503);
  }

  const cfg = manifest.module_config ?? {};
  const expectedModel = cfg.tavus_perception_model;
  const perceptionLayer = (profile.layers as Record<string, unknown> | undefined)?.perception as Record<string, unknown> | undefined;

  if (expectedModel) {
    if (!perceptionLayer || perceptionLayer.perception_model !== expectedModel) {
      throw new StudioSessionError('Studio room perception policy did not match.', 503);
    }
    if (manifest.require_limited_perception === true) {
      const expected: Record<string, unknown> = {
        perception_model: expectedModel,
        emotion_recognition: 'limited',
        callouts: 'off',
      };
      for (const [key, emptyVal] of Object.entries(INACTIVE_PERCEPTION_DEFAULTS)) {
        if (Object.hasOwn(perceptionLayer, key)) {
          expected[key] = emptyVal;
        }
      }
      if (!isDeepStrictEqual(perceptionLayer, expected)) {
        throw new StudioSessionError('Studio room safety settings did not match.', 503);
      }
    }
  }

  const mods = Array.isArray(manifest.enabled_modules) ? manifest.enabled_modules : [];
  if (mods.length === 0) {
    const prompt = typeof profile.system_prompt === 'string' ? profile.system_prompt : '';
    if (!prompt.trim() || (manifest.tavus_prompt_sha256 && sha256(prompt) !== manifest.tavus_prompt_sha256)) {
      throw new StudioSessionError('Studio room prompt verification failed.', 503);
    }
    const layers = profile.layers as Record<string, unknown> | undefined;
    const mcp = layers?.mcp as Record<string, unknown> | undefined;
    if (
      isPresent(profile.skills)
      || isPresent(mcp?.connectors)
      || isPresent(profile.memory_stores)
      || isPresent(profile.objectives_id)
    ) {
      throw new StudioSessionError('Studio room isolation verification failed.', 503);
    }
  }

  return { profile };
}

export async function startStudioSession(
  slug: string,
  options: { enableVision?: boolean } = {},
): Promise<StudioSessionPayload> {
  const manifest = await loadStudioManifest(slug);
  if (!manifest) {
    throw new StudioSessionError('Requested studio demonstration is unavailable.', 404);
  }

  if (manifest.provider === 'anam') {
    const apiKey = cleanEnv('ANAM_API_KEY');
    const personaId = String(manifest.persona_id ?? '').trim();
    if (!apiKey || !personaId) {
      throw new StudioSessionError('Studio session configuration is unavailable.', 503);
    }

    const personaConfig: Record<string, unknown> = { personaId };
    const rawLangs = String(manifest.module_config?.stt_languages ?? '').trim();
    if (rawLangs) {
      const langs = rawLangs
        .split(/[,;\s]+/)
        .map((x) => x.trim().toLowerCase())
        .filter(Boolean);
      if (langs.length >= 2) {
        personaConfig.voiceDetectionOptions = { sttLanguages: langs };
      }
    }

    const tokenResp = await engineAFetch<{ sessionToken?: string; token?: string }>(
      '/auth/session-token',
      apiKey,
      {
        method: 'POST',
        body: { personaConfig },
      },
    );
    const token = String(tokenResp.sessionToken ?? tokenResp.token ?? '').trim();
    if (!token) {
      throw new StudioSessionError('Live studio session could not be authenticated.', 502);
    }

    return {
      transport: 'stream',
      token,
      agentName: manifest.agent_name || 'Live X Agent',
      capabilities: { vision: false },
    };
  }

  // Engine B (real-time WebRTC room with optional camera vision)
  const apiKey = cleanEnv('TAVUS_API_KEY');
  const profileId = String(manifest.pal_id ?? '').trim();
  if (!apiKey || !profileId) {
    throw new StudioSessionError('Studio room configuration is unavailable.', 503);
  }

  const cfg = manifest.module_config ?? {};
  const visionAllowed =
    cfg.tavus_perception_model === 'raven-2'
    && String(cfg.tavus_enable_vision) === 'true'
    && String(cfg.tavus_auto_camera) === 'false';
  const enableVision = Boolean(options.enableVision && visionAllowed);

  const { profile } = await verifyEngineBProfile(manifest, profileId, apiKey);

  const shortBiz = String(manifest.business_name || 'AI Fusion Labs').split(',')[0].trim();
  const isSpecDemo = String(cfg.spec_demo_disclosure ?? '').toLowerCase() === 'true';
  const profileGreeting = String(profile.greeting ?? '').trim();
  const reviewedGreeting = String(cfg.tavus_greeting ?? '').trim();
  const screenDemoGreeting =
    isSpecDemo
    && String(cfg.screen_demo_notice ?? '').toLowerCase() === 'true'
    && Boolean(profileGreeting)
    && profileGreeting === reviewedGreeting;

  const fallbackGreeting = isSpecDemo
    ? `Hi, I'm ${manifest.agent_name || 'your AI specialist'}. This is an independent AI Fusion Labs demo built for evaluation, not affiliated with or endorsed by ${shortBiz}. How can I help you explore it today?`
    : `Hi, I'm ${manifest.agent_name || 'your specialist'} with ${shortBiz}. How can I help you today?`;

  const maxDurationSeconds = 180;
  const convBody: Record<string, unknown> = {
    pal_id: profileId,
    conversation_name: `${shortBiz} - ${manifest.agent_name || 'Live X Agent'} (Studio Demo)`,
    require_auth: true,
    max_participants: 2,
    dynamic_greeting: false,
    custom_greeting:
      isSpecDemo && !screenDemoGreeting && !/\bThis is an independent demo\.$/i.test(profileGreeting)
        ? fallbackGreeting
        : (profileGreeting || reviewedGreeting || fallbackGreeting),
    properties: {
      enable_closed_captions: false,
      enable_recording: false,
      auto_start_recording: false,
      max_call_duration: maxDurationSeconds,
      participant_absent_timeout: 45,
      participant_left_timeout: 0,
    },
  };

  if (typeof profile.default_face_id === 'string' && profile.default_face_id.trim()) {
    convBody.face_id = profile.default_face_id.trim();
  }
  if (enableVision) {
    convBody.conversational_context =
      'Use visual information only while the caller chooses to share their camera.';
  }

  const created = await engineBFetch<{
    conversation_id?: string;
    id?: string;
    conversation_url?: string;
    meeting_token?: string;
  }>('/conversations', apiKey, {
    method: 'POST',
    body: convBody,
  });

  const roomId = String(created.conversation_id ?? created.id ?? '').trim();
  const roomUrl = String(created.conversation_url ?? '').trim();
  const roomToken = String(created.meeting_token ?? '').trim();

  if (!/^[a-zA-Z0-9_-]{4,80}$/.test(roomId) || !roomUrl || roomToken.length < 25) {
    if (/^[a-zA-Z0-9_-]{4,80}$/.test(roomId)) {
      await engineBFetch(`/conversations/${encodeURIComponent(roomId)}/end`, apiKey, { method: 'POST' }).catch(() => undefined);
    }
    throw new StudioSessionError('Live studio room could not be verified.', 502);
  }

  try {
    const room = await engineBFetch<Record<string, unknown>>(
      `/conversations/${encodeURIComponent(roomId)}?verbose=true`,
      apiKey,
    );
    const props = (room.properties ?? {}) as Record<string, unknown>;
    const verifiedId = room.conversation_id === roomId || props.conversation_id === roomId;
    const verifiedUrl = room.conversation_url === roomUrl || props.conversation_url === roomUrl;
    const verifiedProfile = room.pal_id === profileId || props.pal_id === profileId;
    if (!verifiedId || !verifiedUrl || !verifiedProfile) {
      throw new StudioSessionError('Live studio room verification failed.', 502);
    }
  } catch (err) {
    await engineBFetch(`/conversations/${encodeURIComponent(roomId)}/end`, apiKey, { method: 'POST' }).catch(() => undefined);
    if (err instanceof StudioSessionError) throw err;
    throw new StudioSessionError('Live studio room verification failed.', 502);
  }

  return {
    transport: 'room',
    roomId,
    roomUrl,
    roomToken,
    agentName: manifest.agent_name || 'Live X Agent',
    maxDurationSeconds,
    capabilities: { vision: visionAllowed },
  };
}

export async function endStudioRoom(roomId: string): Promise<boolean> {
  const cleanId = String(roomId ?? '').trim();
  if (!/^[a-zA-Z0-9_-]{4,80}$/.test(cleanId)) {
    throw new StudioSessionError('A valid session identifier is required.', 400);
  }
  const apiKey = cleanEnv('TAVUS_API_KEY');
  if (!apiKey) {
    throw new StudioSessionError('Studio room controls are unavailable.', 503);
  }
  await fetch(`${ENGINE_B_BASE}/conversations/${encodeURIComponent(cleanId)}/end`, {
    method: 'POST',
    headers: { 'x-api-key': apiKey },
    signal: AbortSignal.timeout(7_000),
    cache: 'no-store',
  });
  return true;
}

export async function checkStudioAgentHealth(slug: string): Promise<'live' | 'tuning'> {
  const manifest = await loadStudioManifest(slug);
  if (!manifest) return 'tuning';

  try {
    if (manifest.provider === 'anam') {
      const apiKey = cleanEnv('ANAM_API_KEY');
      const personaId = String(manifest.persona_id ?? '').trim();
      if (!apiKey || !personaId) return 'tuning';
      const p = await engineAFetch<{ id?: string; publishedAt?: string }>(
        `/personas/${encodeURIComponent(personaId)}`,
        apiKey,
      );
      return p.id === personaId && Boolean(p.publishedAt) ? 'live' : 'tuning';
    }

    const apiKey = cleanEnv('TAVUS_API_KEY');
    const profileId = String(manifest.pal_id ?? '').trim();
    if (!apiKey || !profileId) return 'tuning';
    await verifyEngineBProfile(manifest, profileId, apiKey);
    return 'live';
  } catch {
    return 'tuning';
  }
}
