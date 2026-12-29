import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ALL_AGENTS } from '@/lib/agents';
import { findStudioShowcaseAgent } from '@/lib/studio/catalog';
import { Play } from 'lucide-react';
import EvanLandingPage from '@/components/evan/EvanLandingPage';
import EvanMeetingScheduler from '@/components/evan/EvanMeetingScheduler';
import AmyInsightLanding from '@/components/agents/AmyInsightLanding';
import { AmyMeetingConcierge } from '@/components/amy/AmyMeetingScheduler';
import DaniEditorialLanding from '@/components/dani/DaniEditorialLanding';

interface Props {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export function generateStaticParams() {
    return ALL_AGENTS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;

    if (slug === 'amy') {
        return {
            title: 'Amy · Senior SDR for Insight',
            description:
                'Meet Amy for focused executive discovery, opportunity qualification, and preparation for the right Insight specialist conversation.',
        };
    }

    if (slug === 'dani') {
        return {
            title: 'Dani · AI Solutions Director',
            description: 'Meet Dani for a focused AI Fusion Labs working session that starts with the business problem and frames a practical next step.',
        };
    }

    if (slug === 'evan') {
        return {
            title: 'Evan · Mullins Moving Concierge',
            description: 'Plan a move with Evan or invite the Mullins Moving concierge to a Google Meet, Zoom, or Microsoft Teams conversation.',
        };
    }

    return {};
}

export default async function AgentDetailPage({ params, searchParams }: Props) {
    const { slug } = await params;
    const resolvedSearchParams = await searchParams;
    if (findStudioShowcaseAgent(slug)) {
        redirect(`/studio/${slug}`);
    }
    const agent = ALL_AGENTS.find((a) => a.slug === slug);
    if (!agent || agent.slug === 'taylor') {
        redirect('/#agents');
    }

    if (agent.slug === 'amy') {
        const rawMeetingProvider = Array.isArray(resolvedSearchParams.meeting)
            ? resolvedSearchParams.meeting[0]
            : resolvedSearchParams.meeting;
        const meetingProvider = rawMeetingProvider === 'google'
            || rawMeetingProvider === 'zoom'
            || rawMeetingProvider === 'teams'
            ? rawMeetingProvider
            : null;
        if (meetingProvider) return <AmyMeetingConcierge initialProvider={meetingProvider} />;
        return <AmyInsightLanding />;
    }

    if (agent.slug === 'dani') {
        const rawSessionState = Array.isArray(resolvedSearchParams.session)
            ? resolvedSearchParams.session[0]
            : resolvedSearchParams.session;
        const rawMeetingProvider = Array.isArray(resolvedSearchParams.meeting)
            ? resolvedSearchParams.meeting[0]
            : resolvedSearchParams.meeting;
        const meetingProvider = rawMeetingProvider === 'google'
            || rawMeetingProvider === 'zoom'
            || rawMeetingProvider === 'teams'
            ? rawMeetingProvider
            : null;
        return (
            <DaniEditorialLanding
                sessionComplete={rawSessionState === 'complete'}
                meetingProvider={meetingProvider}
            />
        );
    }

    if (agent.slug === 'evan') {
        const rawMeetingProvider = Array.isArray(resolvedSearchParams.meeting)
            ? resolvedSearchParams.meeting[0]
            : resolvedSearchParams.meeting;
        const meetingProvider = rawMeetingProvider === 'google'
            || rawMeetingProvider === 'zoom'
            || rawMeetingProvider === 'teams'
            ? rawMeetingProvider
            : null;
        if (meetingProvider) return <EvanMeetingScheduler initialProvider={meetingProvider} />;
        return <EvanLandingPage agent={agent} />;
    }

    const displayName = agent.name
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());

    return (
        <main className="min-h-screen bg-[#f8f4e9] text-[#151b19]">
            <section className="border-b border-[#c9c3b4] bg-[#eee9dc]/65 px-5 py-12 sm:px-8 sm:py-16">
                <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10">
                    <div className="relative aspect-[3/4] w-52 overflow-hidden rounded-[6px] border border-[#c9c3b4] bg-[#17201d] shadow-[0_20px_50px_rgba(21,27,25,.12)] md:w-full">
                        <Image
                            src={agent.thumbnailSrc}
                            alt={`${displayName} — ${agent.role}`}
                            fill
                            priority
                            className="object-cover object-top"
                            sizes="260px"
                        />
                    </div>

                    <div>
                        <div className="mb-4 h-[2px] w-12 bg-[#d55538]" aria-hidden="true" />
                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.17em] text-[#126e64]">
                            AI Fusion Labs · Working Studio Demonstration
                        </p>
                        <h1 className="mt-2 font-serif text-4xl font-semibold leading-none tracking-[-0.04em] text-[#151b19] sm:text-6xl">
                            {displayName}
                        </h1>
                        <p className="mt-3 text-base font-medium text-[#5d645d]">{agent.role}</p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            {agent.liveUrl ? (
                                <Link
                                    href={agent.liveUrl}
                                    className="inline-flex min-h-12 items-center gap-2.5 rounded-[3px] bg-[#126e64] px-6 text-sm font-extrabold text-white shadow-[0_14px_34px_rgba(18,110,100,.18)] transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-[#0d5d54]"
                                >
                                    <Play size={15} fill="currentColor" />
                                    Launch Studio Demo
                                </Link>
                            ) : (
                                <div className="inline-flex min-h-12 cursor-not-allowed items-center gap-2 rounded-[3px] border border-[#c9c3b4] bg-[#eee9dc] px-6 text-sm font-bold text-[#6d736c]">
                                    Coming Soon
                                </div>
                            )}
                            <Link
                                href="/#agents"
                                className="inline-flex min-h-12 items-center rounded-[3px] border border-[#a9a292] bg-white/50 px-5 text-sm font-bold text-[#151b19] transition-colors hover:border-[#126e64] hover:bg-white"
                            >
                                ← Back to studio demos
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Detail body */}
            <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
                <div className="mb-8 border-b border-[#c9c3b4] pb-8">
                    <h2 className="font-serif text-2xl font-semibold text-[#151b19]">Overview</h2>
                    <p className="mt-3 max-w-2xl text-[15px] leading-7 text-[#4c534d]">
                        {displayName} is a working X Agent studio demonstration built by AI Fusion Labs for a {agent.role.toLowerCase()} scenario.
                        This room demonstrates real-time voice and video interaction bounded by approved studio instructions—it is a fictional demonstration, not a client deployment.
                    </p>
                </div>

                {/* Specs grid */}
                <div className="mb-10 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 md:grid-cols-3">
                    {[
                        ['Role', agent.role],
                        ['Format', 'Real-Time Voice & Video'],
                        ['Status', 'Working Studio Demo'],
                        ['Grounding', 'Curated Studio Rules'],
                        ['Deployment', 'Lightweight Web Embed'],
                        ['Handoff', 'Structured Summary & Tools'],
                    ].map(([label, value]) => (
                        <div key={label} className="rounded-[5px] border border-[#c9c3b4] bg-[#fdfbf5] p-4">
                            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#6d736c]">{label}</p>
                            <p className="mt-1.5 font-semibold text-[#151b19]">{value}</p>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}
