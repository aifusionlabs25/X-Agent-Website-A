import { NextResponse } from 'next/server';
import { readDaniPersonaReadiness } from '@/lib/anam/persona-readiness';
import { STUDIO_SHOWCASE_AGENTS } from '@/lib/studio/catalog';
import { checkStudioAgentHealth } from '@/lib/studio/server-registry';

type HealthStatus = 'live' | 'tuning';

interface CachedHealth {
  checkedAt: number;
  agents: Record<string, HealthStatus>;
}

const CACHE_TTL_MS = 60_000;
let cached: CachedHealth | null = null;

export async function GET() {
  const now = Date.now();
  if (cached && now - cached.checkedAt < CACHE_TTL_MS) {
    return NextResponse.json(
      { agents: cached.agents, checkedAt: new Date(cached.checkedAt).toISOString() },
      { headers: { 'Cache-Control': 'public, max-age=30, stale-while-revalidate=60' } },
    );
  }

  const results: Record<string, HealthStatus> = {};
  const apiKey = String(process.env.ANAM_API_KEY ?? '').trim();

  const checks: Array<Promise<void>> = [
    (async () => {
      if (!apiKey) {
        results.dani = 'tuning';
        return;
      }
      try {
        const readiness = await readDaniPersonaReadiness(apiKey);
        results.dani = readiness.ready ? 'live' : 'tuning';
      } catch {
        results.dani = 'tuning';
      }
    })(),
    ...STUDIO_SHOWCASE_AGENTS.map(async (agent) => {
      results[agent.slug] = await checkStudioAgentHealth(agent.slug);
    }),
  ];

  await Promise.all(checks);
  cached = { checkedAt: now, agents: results };

  return NextResponse.json(
    { agents: results, checkedAt: new Date(now).toISOString() },
    { headers: { 'Cache-Control': 'public, max-age=30, stale-while-revalidate=60' } },
  );
}
