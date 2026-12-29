'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Camera, Lock, Mic, Sparkles } from 'lucide-react';
import type { AgentData } from '@/lib/agents';
import {
    STUDIO_VERTICAL_FILTERS,
    type StudioShowcaseAgent,
    type StudioVertical,
} from '@/lib/studio/catalog';
import styles from './StudioEditorial.module.css';

interface FlagshipMeta {
    displayName: string;
    subtitle: string;
    liveProof: string;
    artifactBadge: string;
    href: string;
    ctaLabel: string;
    imagePosition: string;
}

const FLAGSHIP_META: Record<string, FlagshipMeta> = {
    dani: {
        displayName: 'Dani',
        subtitle: 'AI Solutions Director',
        liveProof: 'Frames your workflow problem, walks through X Factory live, and sends a structured working recap on request.',
        artifactBadge: 'Live Solution Pad + Recap',
        href: '/agents/dani',
        ctaLabel: 'Talk to Dani Live',
        imagePosition: 'object-[50%_20%]',
    },
    evan: {
        displayName: 'Evan',
        subtitle: 'Moving Concierge · Move Planner',
        liveProof: 'Captures stops, stairs, timing, and furniture live onto a real-time Move Planner and interactive route map.',
        artifactBadge: 'Move Planner + Live Map',
        href: '/agents/evan',
        ctaLabel: 'Launch Evan + Map',
        imagePosition: 'object-[50%_18%]',
    },
    james: {
        displayName: 'James',
        subtitle: 'Legal Intake · Legal Pad',
        liveProof: 'Conducts calm, bounded after-hours intake while organizing confirmed facts and open questions onto a live Legal Pad.',
        artifactBadge: 'Live Legal Pad',
        href: '/demo/james',
        ctaLabel: 'Launch James + Pad',
        imagePosition: 'object-[50%_18%]',
    },
};

interface StudioShowcaseSectionProps {
    publicFlagships: AgentData[];
    amyAgent: AgentData | null;
    industryAgents: ReadonlyArray<StudioShowcaseAgent>;
}

export default function StudioShowcaseSection({
    publicFlagships,
    amyAgent,
    industryAgents,
}: StudioShowcaseSectionProps) {
    const [activeFilter, setActiveFilter] = useState<'all' | StudioVertical>('all');
    const [healthMap, setHealthMap] = useState<Record<string, 'live' | 'tuning'>>({});

    useEffect(() => {
        let active = true;
        void fetch('/api/studio/health')
            .then((res) => (res.ok ? res.json() : null))
            .then((data: { agents?: Record<string, 'live' | 'tuning'> } | null) => {
                if (active && data?.agents) {
                    setHealthMap(data.agents);
                }
            })
            .catch(() => undefined);
        return () => {
            active = false;
        };
    }, []);

    const filteredIndustryAgents = activeFilter === 'all'
        ? industryAgents
        : industryAgents.filter((agent) => agent.vertical === activeFilter);

    return (
        <section
            id="agents"
            aria-labelledby="studio-showcase-heading"
            className={`${styles.root} ${styles.paper} border-b border-[#c9c3b4] px-5 py-20 sm:px-8 sm:py-24`}
        >
            <div className="mx-auto max-w-7xl">
                {/* TIER 1: Public Flagship Workbenches */}
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <div className="max-w-2xl">
                        <div className="mb-4 h-[2px] w-12 bg-[#d55538]" aria-hidden="true" />
                        <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.17em] text-[#126e64]`}>
                            Flagship Live Workbenches · Open Now
                        </p>
                        <h2
                            id="studio-showcase-heading"
                            className={`${styles.display} mt-3 text-[clamp(2.3rem,4.8vw,3.8rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-[#151b19]`}
                        >
                            Three Open Flagship Rooms. Speak Live Right Now.
                        </h2>
                    </div>
                    <p className="max-w-md text-sm leading-6 text-[#555c56]">
                        Each flagship room combines lifelike voice and video with a custom live on-screen working surface—open to test immediately with no account required.
                    </p>
                </div>

                <div
                    className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3"
                    data-studio-flagship-grid
                >
                    {publicFlagships.map((agent) => {
                        const meta = FLAGSHIP_META[agent.slug];
                        if (!meta) return null;
                        const status = healthMap[agent.slug] ?? 'live';

                        return (
                            <Link
                                key={agent.slug}
                                href={meta.href}
                                className="group flex flex-col overflow-hidden rounded-[7px] border border-[#c9c3b4] bg-[#fdfbf5] shadow-[0_14px_34px_rgba(21,27,25,.05)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-[#126e64] hover:shadow-[0_22px_46px_rgba(21,27,25,.12)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#126e64] motion-reduce:transform-none"
                            >
                                <div className="relative aspect-[4/4.1] w-full overflow-hidden bg-[#17201d]">
                                    <Image
                                        src={agent.thumbnailSrc}
                                        alt={`${meta.displayName} — ${meta.subtitle}`}
                                        fill
                                        className={`object-cover ${meta.imagePosition} transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none`}
                                        sizes="(max-width: 768px) 100vw, 33vw"
                                    />
                                    <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3.5">
                                        <span className={`${styles.mono} inline-flex items-center gap-1.5 rounded-[2px] border border-white/15 bg-[#0e1512]/80 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#e6f7f0] backdrop-blur-md`}>
                                            <span
                                                aria-hidden="true"
                                                className={`h-1.5 w-1.5 rounded-full ${status === 'tuning' ? 'bg-amber-400' : 'bg-[#77ffb2]'}`}
                                            />
                                            {status === 'tuning' ? 'Studio Tuning' : 'Open Live'}
                                        </span>
                                        <span className={`${styles.mono} rounded-[2px] border border-white/15 bg-[#0e1512]/72 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/90 backdrop-blur-md`}>
                                            {meta.artifactBadge}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-1 flex-col justify-between p-6">
                                    <div>
                                        <h3 className={`${styles.display} text-3xl font-semibold leading-none tracking-[-0.03em] text-[#151b19]`}>
                                            {meta.displayName}
                                        </h3>
                                        <p className={`${styles.mono} mt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#126e64]`}>
                                            {meta.subtitle}
                                        </p>
                                        <p className="mt-3 text-sm leading-6 text-[#4c534d]">
                                            {meta.liveProof}
                                        </p>
                                    </div>

                                    <div className="mt-6 flex items-center justify-between border-t border-[#e5dfd2] pt-4 text-xs font-extrabold uppercase tracking-[0.1em] text-[#151b19] group-hover:text-[#126e64]">
                                        <span className="inline-flex items-center gap-2">
                                            <Mic aria-hidden="true" size={14} className="text-[#126e64]" />
                                            {meta.ctaLabel}
                                        </span>
                                        <ArrowUpRight aria-hidden="true" size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* TIER 2: Dedicated Private Enterprise Preview Banner (Amy) */}
                {amyAgent && (
                    <div className="mt-8 overflow-hidden rounded-[8px] border border-[#24312c] bg-[#151b19] text-[#f8f4e9] shadow-[0_20px_50px_rgba(21,27,25,.14)]">
                        <div className="grid grid-cols-1 items-center gap-6 p-6 sm:p-8 lg:grid-cols-[9rem_minmax(0,1fr)_auto]">
                            <div className="relative h-32 w-32 overflow-hidden rounded-[6px] border border-white/15 bg-[#1e2a25] lg:h-36 lg:w-36">
                                <Image
                                    src={amyAgent.thumbnailSrc}
                                    alt="Amy — Enterprise SDR · Workbench v2"
                                    fill
                                    className="object-cover object-[50%_18%]"
                                    sizes="144px"
                                />
                            </div>

                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <span className={`${styles.mono} inline-flex items-center gap-1.5 rounded-[2px] border border-amber-300/35 bg-amber-400/12 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.15em] text-amber-200`}>
                                        <Lock aria-hidden="true" size={11} />
                                        Private Client Preview · Invite Only
                                    </span>
                                    <span className={`${styles.mono} text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9be8ce]`}>
                                        Enterprise SDR · Workbench v2
                                    </span>
                                </div>
                                <h3 className={`${styles.display} mt-2.5 text-2xl font-semibold leading-tight text-white sm:text-3xl`}>
                                    Amy — Executive Discovery &amp; Multi-Panel Solution Workbench
                                </h3>
                                <p className="mt-2 max-w-2xl text-sm leading-6 text-white/72">
                                    Our enterprise flagship updates a live visual brief, solution roadmap, catalog, and executive notes panel in real time during discovery. Protected behind a one-time access code for invited enterprise reviews.
                                </p>
                            </div>

                            <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
                                <Link
                                    href="/agents/amy"
                                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[3px] bg-[#126e64] px-5 text-xs font-extrabold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#0f8074]"
                                >
                                    Enter Access Code
                                    <ArrowRight aria-hidden="true" size={14} />
                                </Link>
                                <Link
                                    href="#beta-signup"
                                    className="inline-flex min-h-11 items-center justify-center rounded-[3px] border border-white/20 px-5 text-xs font-bold uppercase tracking-[0.1em] text-white/85 transition-colors hover:border-white/45 hover:text-white"
                                >
                                    Request Invite
                                </Link>
                            </div>
                        </div>
                    </div>
                )}

                {/* TIER 3: X Factory Industry Showcase (6 Newly Ported Lifelike Agents) */}
                <div id="industry-showcase" className="mt-20 border-t border-[#c9c3b4] pt-16 scroll-mt-24">
                    <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                        <div className="max-w-2xl">
                            <div className="mb-4 h-[2px] w-12 bg-[#d55538]" aria-hidden="true" />
                            <p className={`${styles.mono} inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#126e64]`}>
                                <Sparkles aria-hidden="true" size={12} className="text-[#d55538]" />
                                Built with X Factory · 6 New Lifelike Rooms
                            </p>
                            <h2 className={`${styles.display} mt-3 text-[clamp(2.1rem,4.2vw,3.3rem)] font-semibold leading-[0.96] tracking-[-0.042em] text-[#151b19]`}>
                                Industry Showcase. One Unified Studio Shell.
                            </h2>
                        </div>

                        {/* Vertical Filter Pills */}
                        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter industry showcase by vertical">
                            {STUDIO_VERTICAL_FILTERS.map((filter) => {
                                const isActive = filter.id === activeFilter;
                                const count = filter.id === 'all'
                                    ? industryAgents.length
                                    : industryAgents.filter((a) => a.vertical === filter.id).length;
                                return (
                                    <button
                                        key={filter.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => setActiveFilter(filter.id)}
                                        className={`${styles.mono} rounded-[3px] border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
                                            isActive
                                                ? 'border-[#151b19] bg-[#151b19] text-[#f8f4e9]'
                                                : 'border-[#c9c3b4] bg-[#fdfbf5] text-[#4c534d] hover:border-[#126e64] hover:text-[#151b19]'
                                        }`}
                                    >
                                        {filter.label} ({count})
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredIndustryAgents.map((agent) => {
                            const status = healthMap[agent.slug] ?? 'live';
                            return (
                                <article
                                    key={agent.slug}
                                    className="group flex flex-col overflow-hidden rounded-[7px] border border-[#c9c3b4] bg-[#fdfbf5] shadow-[0_12px_30px_rgba(21,27,25,.04)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-[#126e64] hover:shadow-[0_20px_44px_rgba(21,27,25,.10)]"
                                >
                                    <Link href={`/studio/${agent.slug}`} className="relative block aspect-[16/11] w-full overflow-hidden bg-[#17201d]">
                                        <Image
                                            src={agent.portraitSrc}
                                            alt={`${agent.displayName} — ${agent.roleTitle}`}
                                            fill
                                            className={`object-cover ${agent.portraitPosition} transition-transform duration-500 group-hover:scale-[1.03]`}
                                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        />
                                        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
                                            <span className={`${styles.mono} inline-flex items-center gap-1.5 rounded-[2px] border border-white/15 bg-[#0e1512]/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.13em] text-[#e6f7f0] backdrop-blur-md`}>
                                                <span
                                                    aria-hidden="true"
                                                    className={`h-1.5 w-1.5 rounded-full ${status === 'tuning' ? 'bg-amber-400' : 'bg-[#77ffb2]'}`}
                                                />
                                                {status === 'tuning' ? 'Tuning' : 'Live Now'}
                                            </span>
                                            <span className={`${styles.mono} rounded-[2px] border border-white/15 bg-[#0e1512]/72 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/90 backdrop-blur-md`}>
                                                {agent.verticalLabel}
                                            </span>
                                        </div>
                                        {agent.visionSupported && (
                                            <div className="absolute bottom-3 left-3">
                                                <span className={`${styles.mono} inline-flex items-center gap-1 rounded-[2px] bg-[#126e64]/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur-md`}>
                                                    <Camera aria-hidden="true" size={10} />
                                                    Optional Vision
                                                </span>
                                            </div>
                                        )}
                                    </Link>

                                    <div className="flex flex-1 flex-col justify-between p-5">
                                        <div>
                                            <div className="flex items-baseline justify-between gap-2">
                                                <h3 className={`${styles.display} text-2xl font-semibold leading-tight text-[#151b19]`}>
                                                    {agent.displayName}
                                                </h3>
                                                <span className={`${styles.mono} text-[9px] font-semibold uppercase tracking-[0.12em] text-[#6d736c]`}>
                                                    Independent Demo
                                                </span>
                                            </div>
                                            <p className={`${styles.mono} mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#126e64]`}>
                                                {agent.roleTitle} · {agent.businessName}
                                            </p>
                                            <p className="mt-2.5 text-[13px] leading-6 text-[#4c534d]">
                                                {agent.summary}
                                            </p>

                                            {/* Quick Starter Prompt Peek */}
                                            <div className="mt-3.5 rounded-[4px] border border-[#e5dfd2] bg-[#f8f4e9]/80 px-3 py-2.5">
                                                <p className={`${styles.mono} text-[9px] font-bold uppercase tracking-[0.13em] text-[#6d736c]`}>
                                                    Try asking
                                                </p>
                                                <p className="mt-1 truncate text-xs font-medium text-[#2c3431]">
                                                    “{agent.starterPrompts[0]}”
                                                </p>
                                            </div>
                                        </div>

                                        <Link
                                            href={`/studio/${agent.slug}`}
                                            className="mt-5 inline-flex min-h-10 w-full items-center justify-between rounded-[3px] border border-[#151b19]/20 bg-[#151b19] px-4 text-xs font-extrabold uppercase tracking-[0.1em] text-[#f8f4e9] transition-colors hover:border-[#126e64] hover:bg-[#126e64]"
                                        >
                                            <span className="inline-flex items-center gap-2">
                                                <Mic aria-hidden="true" size={13} />
                                                Enter Live Room
                                            </span>
                                            <ArrowUpRight aria-hidden="true" size={15} />
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
