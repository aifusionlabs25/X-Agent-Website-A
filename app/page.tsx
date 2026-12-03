import HeroBillboard from '@/components/home/HeroBillboard';
import RealSessionSection from '@/components/home/RealSessionSection';
import StudioShowcaseSection from '@/components/home/StudioShowcaseSection';
import FounderPilotSection from '@/components/home/FounderPilotSection';
import FAQSection from '@/components/home/FAQSection';
import BetaSignupSection from '@/components/home/BetaSignupSection';
import { ALL_AGENTS, type AgentData } from '@/lib/agents';

const FLAGSHIP_AGENT_SLUGS = ['dani', 'evan', 'amy', 'james'] as const;
const FLAGSHIP_AGENT_SET = new Set<string>(FLAGSHIP_AGENT_SLUGS);

function selectFlagshipAgents(agents: AgentData[]): AgentData[] {
  const bySlug = new Map(agents.map((agent) => [agent.slug, agent]));
  return FLAGSHIP_AGENT_SLUGS
    .map((slug) => bySlug.get(slug))
    .filter((agent): agent is AgentData => Boolean(agent));
}

function selectConceptAgents(agents: AgentData[]): AgentData[] {
  return agents.filter((agent) => !FLAGSHIP_AGENT_SET.has(agent.slug));
}

export default function HomePage() {
  const hideAmy = process.env.NEXT_PUBLIC_HIDE_AMY === 'true';
  const visibleAgents = hideAmy
    ? ALL_AGENTS.filter((agent) => agent.slug !== 'amy')
    : ALL_AGENTS;

  const flagshipAgents = selectFlagshipAgents(visibleAgents);
  const conceptAgents = selectConceptAgents(visibleAgents);

  return (
    <main className="min-h-screen bg-[#f8f4e9] text-[#151b19]">
      {/* Editorial Studio Hero */}
      <HeroBillboard />

      {/* What Happens in a Real Session */}
      <RealSessionSection />

      {/* Curated Studio Showcase: 4 Flagship Rooms + Secondary Concept Row */}
      <StudioShowcaseSection
        flagshipAgents={flagshipAgents}
        conceptAgents={conceptAgents}
      />

      {/* Founder Pilot 5-Step Process */}
      <FounderPilotSection />

      {/* Grounded FAQ */}
      <FAQSection />

      {/* 3 Founder Pilot Slots Intake */}
      <BetaSignupSection />
    </main>
  );
}
