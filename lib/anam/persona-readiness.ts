import { createHash } from 'node:crypto';
import {
    AMY_RUNTIME_MANAGED_PROMPT_MARKER_PAIRS,
    AMY_RUNTIME_RELEASE_MANIFEST,
    AMY_RUNTIME_REQUIRED_TOOL_NAMES,
    inspectAmyRuntimeRelease,
    readAmyRuntimeReleaseState,
} from './amy-runtime-release-contract.mjs';
import type {
    AmyRuntimeReleaseManifest,
    AmyRuntimeReleaseReadiness,
} from './amy-runtime-release-contract.mjs';
import { DANI_PERSONA_ID, EVAN_PERSONA_ID } from './persona-ids.ts';

export { DANI_PERSONA_ID, EVAN_PERSONA_ID } from './persona-ids.ts';

const ANAM_API_BASE = 'https://api.anam.ai/v1';

export const AMY_CARA4_EXPECTED_LLM_ID = AMY_RUNTIME_RELEASE_MANIFEST.persona.llmId;
export const AMY_CARA4_EXPECTED_NAME = AMY_RUNTIME_RELEASE_MANIFEST.persona.name;
export const AMY_CARA4_EXPECTED_AVATAR_ID = AMY_RUNTIME_RELEASE_MANIFEST.persona.avatarId;
export const AMY_CARA4_EXPECTED_VOICE_ID = AMY_RUNTIME_RELEASE_MANIFEST.persona.voiceId;
export const AMY_CARA4_EXPECTED_INITIAL_MESSAGE = AMY_RUNTIME_RELEASE_MANIFEST.persona.initialMessage;

export const AMY_CARA4_REQUIRED_TOOL_NAMES = AMY_RUNTIME_REQUIRED_TOOL_NAMES;

export const AMY_CARA4_REQUIRED_PROMPT_MARKERS = AMY_RUNTIME_MANAGED_PROMPT_MARKER_PAIRS
    .flatMap(pair => [pair.start, pair.end]);

export const EVAN_REQUIRED_TOOL_NAMES = [
    'Knowledge_Evan_Mullins_Moving',
    'skip_turn',
    'send_mullins_follow_up_email',
    'end_mullins_session',
    'show_move_planner',
] as const;

export const EVAN_EXPECTED_NAME = 'Evan Mullins Moving Concierge - Replacement Candidate';
export const EVAN_EXPECTED_AVATAR_ID = 'a2146a9f-c46b-4d6a-b2c7-c66c6a559665';
export const EVAN_EXPECTED_VOICE_ID = '615ad2e8-c34a-4993-8aa3-36fd4dc3a876';
export const EVAN_EXPECTED_LLM_ID = '2032d289-6faa-46e6-819c-fbe4dd79a37a';
export const EVAN_EXPECTED_PROMPT_SHA256 = '39ec515166edc8a88c305ba1e0274eb416e0aae3494e46101a298439bd5e0c2b';
export const EVAN_MINIMUM_PUBLISHED_AT = '2026-09-11T01:09:12.390Z';

export const EVAN_REQUIRED_TOOL_IDS = {
    Knowledge_Evan_Mullins_Moving: 'fc93e067-9254-4635-a4a6-645970d12548',
    skip_turn: '69a89bda-9e11-443f-84c0-1cbea75e4fcb',
    end_mullins_session: 'ac5c9f09-fc18-4702-8818-8d8b812164a9',
    send_mullins_follow_up_email: 'bc0b4e00-3a04-4139-a699-b90c5c7b6415',
    show_move_planner: 'db2dce25-ffd0-4913-89c5-e5901b42f127',
} as const;

export const EVAN_REQUIRED_VOICE_DETECTION = {
    endOfSpeechSensitivity: 0.05,
    silenceBeforeAutoEndTurnSeconds: 3,
    silenceBeforeSkipTurnSeconds: 0,
    silenceBeforeSessionEndSeconds: 0,
    speechEnhancementLevel: 0.7,
} as const;

export const EVAN_REQUIRED_PROMPT_MARKERS = [
    '<!-- EVAN_ANAM_CORE_START -->',
    '<!-- EVAN_ANAM_CORE_END -->',
    '<!-- EVAN_AGENTMAIL_START -->',
    '<!-- EVAN_AGENTMAIL_END -->',
] as const;

export const AMY_CARA4_FORBIDDEN_TOOL_NAMES = [
    'capture_sales_handoff',
    'end_call',
    'search_insight_catalog',
] as const;

export const DANI_EXPECTED_NAME = 'Dani AI Solutions Director';
export const DANI_EXPECTED_AVATAR_ID = '3181f2a3-a69e-46fa-84a2-ac60ed0cd21a';
export const DANI_EXPECTED_VOICE_ID = '90a1acd3-4fc0-11f1-84b0-52bacf74fa75';
export const DANI_EXPECTED_LLM_ID = '0934d97d-0c3a-4f33-91b0-5e136a0ef466';
export const DANI_EXPECTED_PROMPT_SHA256 = '6ee58860a4928535c61b2ab94d45a4152b1a6bcc2b9a2ace2eb2f74f23bcbd3d';
export const DANI_MINIMUM_PUBLISHED_AT = '2026-08-11T01:53:25.024Z';

export const DANI_REQUIRED_TOOL_NAMES = [
    'Knowledge_Dani_AI_Solutions_Director',
    'skip_turn',
    'end_dani_session',
    'send_dani_follow_up_email',
    'confirm_dani_live_identity',
] as const;

export const DANI_REQUIRED_TOOL_IDS = {
    Knowledge_Dani_AI_Solutions_Director: '312d939d-8e3f-45f5-aab1-b2b63fb5022b',
    skip_turn: '69a89bda-9e11-443f-84c0-1cbea75e4fcb',
    end_dani_session: '97aa437c-d220-41f3-9b0e-fcd4db6ce4e8',
    send_dani_follow_up_email: '1e44a342-ca25-4c78-bbef-51cded9c8d68',
    confirm_dani_live_identity: '584b2e44-3827-4178-9233-a3bd69104e28',
} as const;

export const DANI_REQUIRED_PROMPT_MARKERS = [
    '<!-- DANI_AI_SOLUTIONS_DIRECTOR_CORE_START -->',
    '<!-- DANI_AI_SOLUTIONS_DIRECTOR_CORE_END -->',
    '<!-- DANI_LIVE_VOICE_CONTRACT_START -->',
    '<!-- DANI_LIVE_VOICE_CONTRACT_END -->',
    '<!-- DANI_OBSERVED_BEHAVIOR_CORRECTIONS_START -->',
    '<!-- DANI_OBSERVED_BEHAVIOR_CORRECTIONS_END -->',
    '<!-- DANI_CLAIM_GATE_START -->',
    '<!-- DANI_CLAIM_GATE_END -->',
    '<!-- DANI_RETURNING_MEMORY_START -->',
    '<!-- DANI_RETURNING_MEMORY_END -->',
    '<!-- DANI_POST_CALL_EMAIL_START -->',
    '<!-- DANI_POST_CALL_EMAIL_END -->',
] as const;

export const DANI_REQUIRED_VOICE_DETECTION = {
    endOfSpeechSensitivity: 0.05,
    silenceBeforeAutoEndTurnSeconds: 3,
    silenceBeforeSkipTurnSeconds: 0,
    silenceBeforeSessionEndSeconds: 180,
    speechEnhancementLevel: 0.9,
} as const;

type PersonaTool = {
    id?: unknown;
    _toolId?: unknown;
    name?: unknown;
};

type PersonaPayload = {
    id?: unknown;
    name?: unknown;
    publishedAt?: unknown;
    avatarId?: unknown;
    avatarModel?: unknown;
    avatar?: {
        id?: unknown;
    } | null;
    voiceId?: unknown;
    voice?: {
        id?: unknown;
        voiceId?: unknown;
    } | null;
    llmId?: unknown;
    llm?: {
        id?: unknown;
    } | null;
    languageCode?: unknown;
    initialMessage?: unknown;
    tools?: unknown;
    voiceDetectionOptions?: Record<string, unknown> | null;
    zeroDataRetention?: unknown;
    enableAudioPassthrough?: unknown;
    brain?: {
        systemPrompt?: unknown;
        llmId?: unknown;
        llm?: {
            id?: unknown;
        } | null;
    } | null;
};

export type AmyCara4PersonaReadiness = AmyRuntimeReleaseReadiness;

export type EvanPersonaReadiness = {
    ready: boolean;
    personaIdMatches: boolean;
    identityMatches: boolean;
    publishedRevisionMatches: boolean;
    cara4AvatarConfigured: boolean;
    avatarIdMatches: boolean;
    voiceIdMatches: boolean;
    llmIdMatches: boolean;
    promptHashMatches: boolean;
    voiceDetectionConfigured: boolean;
    sessionDataRetentionConfigured: boolean;
    anamTranscriptionPipelineConfigured: boolean;
    toolAttachmentMatches: boolean;
    missingToolNames: string[];
    missingPromptMarkers: string[];
};

export type DaniPersonaReadiness = {
    ready: boolean;
    personaIdMatches: boolean;
    identityMatches: boolean;
    publishedRevisionMatches: boolean;
    cara4AvatarConfigured: boolean;
    avatarIdMatches: boolean;
    voiceIdMatches: boolean;
    llmIdMatches: boolean;
    promptHashMatches: boolean;
    voiceDetectionConfigured: boolean;
    sessionDataRetentionConfigured: boolean;
    anamTranscriptionPipelineConfigured: boolean;
    toolAttachmentMatches: boolean;
    missingToolNames: string[];
    missingPromptMarkers: string[];
};

type ReadinessOptions = {
    apiKey: string;
    fetchImpl?: typeof fetch;
    manifest?: AmyRuntimeReleaseManifest | unknown;
    knowledgeManifest?: unknown;
};

function toolNamesFromPersona(persona: PersonaPayload): Set<string> {
    if (!Array.isArray(persona.tools)) return new Set();
    return new Set(
        persona.tools
            .map((tool: PersonaTool) => typeof tool?.name === 'string' ? tool.name.trim() : '')
            .filter(Boolean),
    );
}

function personaToolAttachmentMatches(
    persona: PersonaPayload,
    requiredToolIds: Readonly<Record<string, string>>,
): boolean {
    if (!Array.isArray(persona.tools) || persona.tools.length !== Object.keys(requiredToolIds).length) return false;
    const actual = new Map<string, string>();
    for (const tool of persona.tools as PersonaTool[]) {
        const name = typeof tool?.name === 'string' ? tool.name.trim() : '';
        const id = typeof tool?._toolId === 'string'
            ? tool._toolId
            : typeof tool?.id === 'string'
                ? tool.id
                : '';
        if (!name || !id || actual.has(name)) return false;
        actual.set(name, id);
    }
    return Object.entries(requiredToolIds)
        .every(([name, id]) => actual.get(name) === id);
}

function avatarIdFromPersona(persona: PersonaPayload): unknown {
    return persona.avatar?.id ?? persona.avatarId;
}

function voiceIdFromPersona(persona: PersonaPayload): unknown {
    return persona.voice?.id ?? persona.voice?.voiceId ?? persona.voiceId;
}

function llmIdFromPersona(persona: PersonaPayload): unknown {
    return persona.brain?.llm?.id
        ?? persona.brain?.llmId
        ?? persona.llm?.id
        ?? persona.llmId;
}

function managedPromptSha256(value: string): string {
    const normalized = value.replace(/\r\n?/g, '\n');
    const marker = '<!-- DANI_POST_CALL_EMAIL_END -->';
    const markerAt = normalized.lastIndexOf(marker);
    const managedSource = markerAt >= 0
        ? normalized.slice(0, markerAt + marker.length)
        : normalized.split('\n# TOOLS\n', 1)[0];
    const managed = `${managedSource.trim()}\n`;
    return createHash('sha256').update(managed, 'utf8').digest('hex');
}

export function inspectAmyCara4PersonaReadiness(
    persona: PersonaPayload,
    expectedPersonaId: string,
    options: {
        knowledgeTool?: Record<string, unknown> | null;
        knowledgeGroup?: Record<string, unknown> | null;
        manifest?: AmyRuntimeReleaseManifest | unknown;
        knowledgeManifest?: unknown;
    } = {},
): AmyCara4PersonaReadiness {
    return inspectAmyRuntimeRelease({
        persona,
        requestedPersonaId: expectedPersonaId,
        knowledgeTool: options.knowledgeTool ?? null,
        knowledgeGroup: options.knowledgeGroup ?? null,
        manifest: options.manifest ?? AMY_RUNTIME_RELEASE_MANIFEST,
        knowledgeManifest: options.knowledgeManifest,
    });
}

export async function readAmyCara4PersonaReadiness(
    personaId: string,
    options: ReadinessOptions,
): Promise<AmyCara4PersonaReadiness> {
    const state = await readAmyRuntimeReleaseState(personaId, {
        apiKey: options.apiKey,
        fetchImpl: options.fetchImpl,
        manifest: options.manifest ?? AMY_RUNTIME_RELEASE_MANIFEST,
        knowledgeManifest: options.knowledgeManifest,
    });
    return state.readiness;
}

export function inspectEvanPersonaReadiness(
    persona: PersonaPayload,
): EvanPersonaReadiness {
    const toolNames = toolNamesFromPersona(persona);
    const prompt = typeof persona.brain?.systemPrompt === 'string'
        ? persona.brain.systemPrompt
        : '';
    const personaIdMatches = persona.id === EVAN_PERSONA_ID;
    const identityMatches = persona.name === EVAN_EXPECTED_NAME;
    const publishedAtMs = typeof persona.publishedAt === 'string'
        ? Date.parse(persona.publishedAt)
        : Number.NaN;
    const publishedRevisionMatches = Number.isFinite(publishedAtMs)
        && publishedAtMs >= Date.parse(EVAN_MINIMUM_PUBLISHED_AT);
    const sessionDataRetentionConfigured = persona.zeroDataRetention === false;
    const anamTranscriptionPipelineConfigured = persona.enableAudioPassthrough === false;
    const cara4AvatarConfigured = typeof persona.avatarModel === 'string' && /^cara-4(?:$|[.-])/.test(persona.avatarModel);
    const avatarIdMatches = avatarIdFromPersona(persona) === EVAN_EXPECTED_AVATAR_ID;
    const voiceIdMatches = voiceIdFromPersona(persona) === EVAN_EXPECTED_VOICE_ID;
    const llmIdMatches = llmIdFromPersona(persona) === EVAN_EXPECTED_LLM_ID;
    const promptHashMatches = managedPromptSha256(prompt) === EVAN_EXPECTED_PROMPT_SHA256;
    const voiceDetectionConfigured = Object.entries(EVAN_REQUIRED_VOICE_DETECTION)
        .every(([name, value]) => persona.voiceDetectionOptions?.[name] === value);
    const exactToolAttachmentMatches = personaToolAttachmentMatches(persona, EVAN_REQUIRED_TOOL_IDS);
    const missingToolNames = EVAN_REQUIRED_TOOL_NAMES
        .filter(name => !toolNames.has(name));
    const missingPromptMarkers = EVAN_REQUIRED_PROMPT_MARKERS
        .filter(marker => !prompt.includes(marker));

    return {
        ready: personaIdMatches
            && identityMatches
            && publishedRevisionMatches
            && cara4AvatarConfigured
            && avatarIdMatches
            && voiceIdMatches
            && llmIdMatches
            && promptHashMatches
            && voiceDetectionConfigured
            && exactToolAttachmentMatches
            && missingToolNames.length === 0
            && sessionDataRetentionConfigured
            && anamTranscriptionPipelineConfigured
            && missingPromptMarkers.length === 0,
        personaIdMatches,
        identityMatches,
        publishedRevisionMatches,
        cara4AvatarConfigured,
        avatarIdMatches,
        voiceIdMatches,
        llmIdMatches,
        promptHashMatches,
        voiceDetectionConfigured,
        toolAttachmentMatches: exactToolAttachmentMatches,
        missingToolNames,
        missingPromptMarkers,
        sessionDataRetentionConfigured,
        anamTranscriptionPipelineConfigured,
    };
}

export async function readEvanPersonaReadiness(
    apiKey: string,
    fetchImpl: typeof fetch = fetch,
): Promise<EvanPersonaReadiness> {
    const response = await fetchImpl(
        `${ANAM_API_BASE}/personas/${EVAN_PERSONA_ID}`,
        {
            headers: { Authorization: `Bearer ${apiKey.trim()}` },
            signal: AbortSignal.timeout(5_000),
            cache: 'no-store',
        },
    );
    if (!response.ok) {
        throw new Error(`Anam Evan readiness request failed (${response.status})`);
    }
    const persona = await response.json().catch(() => null) as PersonaPayload | null;
    if (!persona || typeof persona !== 'object') {
        throw new Error('Anam Evan readiness response was invalid');
    }
    return inspectEvanPersonaReadiness(persona);
}

export function inspectDaniPersonaReadiness(
    persona: PersonaPayload,
): DaniPersonaReadiness {
    const toolNames = toolNamesFromPersona(persona);
    const prompt = typeof persona.brain?.systemPrompt === 'string'
        ? persona.brain.systemPrompt
        : '';
    const promptSha256 = managedPromptSha256(prompt);
    const personaIdMatches = persona.id === DANI_PERSONA_ID;
    const identityMatches = persona.name === DANI_EXPECTED_NAME;
    const publishedAtMs = typeof persona.publishedAt === 'string'
        ? Date.parse(persona.publishedAt)
        : Number.NaN;
    const cara4AvatarConfigured = typeof persona.avatarModel === 'string' && /^cara-4(?:$|[.-])/.test(persona.avatarModel);
    const avatarIdMatches = avatarIdFromPersona(persona) === DANI_EXPECTED_AVATAR_ID;
    const voiceIdMatches = voiceIdFromPersona(persona) === DANI_EXPECTED_VOICE_ID;
    const llmIdMatches = llmIdFromPersona(persona) === DANI_EXPECTED_LLM_ID;
    const publishedRevisionMatches = Number.isFinite(publishedAtMs)
        && publishedAtMs >= Date.parse(DANI_MINIMUM_PUBLISHED_AT);
    const promptHashMatches = promptSha256 === DANI_EXPECTED_PROMPT_SHA256;
    const voiceDetectionConfigured = Object.entries(DANI_REQUIRED_VOICE_DETECTION)
        .every(([name, value]) => persona.voiceDetectionOptions?.[name] === value);
    const sessionDataRetentionConfigured = persona.zeroDataRetention === false;
    const anamTranscriptionPipelineConfigured = persona.enableAudioPassthrough === false;
    const toolAttachmentMatches = personaToolAttachmentMatches(persona, DANI_REQUIRED_TOOL_IDS);
    const missingToolNames = DANI_REQUIRED_TOOL_NAMES.filter(name => !toolNames.has(name));
    const missingPromptMarkers = DANI_REQUIRED_PROMPT_MARKERS.filter(marker => !prompt.includes(marker));

    return {
        ready: personaIdMatches
            && identityMatches
            && publishedRevisionMatches
            && cara4AvatarConfigured
            && avatarIdMatches
            && voiceIdMatches
            && llmIdMatches
            && promptHashMatches
            && voiceDetectionConfigured
            && sessionDataRetentionConfigured
            && anamTranscriptionPipelineConfigured
            && toolAttachmentMatches
            && missingToolNames.length === 0
            && missingPromptMarkers.length === 0,
        personaIdMatches,
        identityMatches,
        publishedRevisionMatches,
        cara4AvatarConfigured,
        avatarIdMatches,
        voiceIdMatches,
        llmIdMatches,
        promptHashMatches,
        voiceDetectionConfigured,
        sessionDataRetentionConfigured,
        anamTranscriptionPipelineConfigured,
        toolAttachmentMatches,
        missingToolNames,
        missingPromptMarkers,
    };
}

export async function readDaniPersonaReadiness(
    apiKey: string,
    fetchImpl: typeof fetch = fetch,
): Promise<DaniPersonaReadiness> {
    const response = await fetchImpl(
        `${ANAM_API_BASE}/personas/${DANI_PERSONA_ID}`,
        {
            headers: { Authorization: `Bearer ${apiKey.trim()}` },
            signal: AbortSignal.timeout(5_000),
            cache: 'no-store',
        },
    );
    if (!response.ok) {
        throw new Error(`Anam Dani readiness request failed (${response.status})`);
    }
    const persona = await response.json().catch(() => null) as PersonaPayload | null;
    if (!persona || typeof persona !== 'object') {
        throw new Error('Anam Dani readiness response was invalid');
    }
    return inspectDaniPersonaReadiness(persona);
}

