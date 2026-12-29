import HeroBillboard from '@/components/home/HeroBillboard';
import StudioShowcaseSection from '@/components/home/StudioShowcaseSection';
import RealSessionSection from '@/components/home/RealSessionSection';
import FounderPilotSection from '@/components/home/FounderPilotSection';
import FAQSection from '@/components/home/FAQSection';
import BetaSignupSection from '@/components/home/BetaSignupSection';
import { ALL_AGENTS, type AgentData } from '@/lib/agents';
import { STUDIO_SHOWCASE_AGENTS } from '@/lib/studio/catalog';

const PUBLIC_FLAGSHIP_SLUGS = ['dani', 'evan', 'james'] as const;

function selectBySlugs(agents: AgentData[], slugs: readonly string[]): AgentData[] {
  const bySlug = new Map(agents.map((agent) => [agent.slug, agent]));
  return slugs
    .map((slug) => bySlug.get(slug))
    .filter((agent): agent is AgentData => Boolean(agent));
}

export default function HomePage() {
  const hideAmy = process.env.NEXT_PUBLIC_HIDE_AMY === 'true';
  const publicFlagships = selectBySlugs(ALL_AGENTS, PUBLIC_FLAGSHIP_SLUGS);
  const amyAgent = hideAmy ? null : (ALL_AGENTS.find((agent) => agent.slug === 'amy') ?? null);

  return (
    <main className="min-h-screen bg-[#f8f4e9] text-[#151b19]">
      {/* Architectural Editorial Hero with Interactive Multi-Room Stage */}
      <HeroBillboard />

      {/* 3-Tier Curated Studio Directly Below Hero: Flagships + Amy Private Preview + 6 Industry Rooms */}
      <StudioShowcaseSection
        publicFlagships={publicFlagships}
        amyAgent={amyAgent}
        industryAgents={STUDIO_SHOWCASE_AGENTS}
      />

      {/* Backend Tooling, CRM/API/Webhook Capabilities & 1-2 Minute Handoff Preview */}
      <RealSessionSection />

      {/* Flexible Scope-Driven Founder Pilots */}
      <FounderPilotSection />

      {/* Grounded FAQ */}
      <FAQSection />

      {/* Founder Pilot Intake */}
      <BetaSignupSection />
    </main>
  );
}
