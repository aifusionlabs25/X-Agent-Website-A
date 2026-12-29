import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import XAgentSessionShell from '@/components/studio/XAgentSessionShell';
import { findStudioShowcaseAgent, STUDIO_SHOWCASE_AGENTS } from '@/lib/studio/catalog';

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return STUDIO_SHOWCASE_AGENTS.map((agent) => ({ slug: agent.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const agent = findStudioShowcaseAgent(slug);
  if (!agent) return {};
  return {
    title: `${agent.displayName} · ${agent.roleTitle} | AI Fusion Labs`,
    description: agent.summary,
  };
}

export default async function StudioAgentPage({ params }: Props) {
  const { slug } = await params;
  const agent = findStudioShowcaseAgent(slug);
  if (!agent) notFound();

  return <XAgentSessionShell agent={agent} />;
}
