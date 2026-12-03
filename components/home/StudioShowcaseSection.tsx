import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { AgentData } from '@/lib/agents';
import styles from './StudioEditorial.module.css';

interface FlagshipMeta {
    displayName: string;
    subtitle: string;
    liveProof: string;
    artifactBadge: string;
    imagePosition?: string;
}

const FLAGSHIP_META: Record<string, FlagshipMeta> = {
    dani: {
        displayName: 'Dani',
        subtitle: 'AI Solutions Director',
        liveProof: 'Frames your workflow problem, compares practical AI patterns, and sends a structured working recap on request.',
        artifactBadge: 'Live Voice + Verified Recap',
        imagePosition: 'object-[50%_20%]',
    },
    evan: {
        displayName: 'Evan',
        subtitle: 'Moving Concierge · Move Planner',
        liveProof: 'Captures stops, stairs, timing, and furniture live onto a real-time Move Planner and interactive route map.',
        artifactBadge: 'Move Planner + Live Map',
        imagePosition: 'object-[50%_18%]',
    },
    amy: {
        displayName: 'Amy',
        subtitle: 'Enterprise SDR · Workbench v2',
        liveProof: 'Leads structured executive discovery while updating a live visual brief, roadmap, and notes panel on screen.',
        artifactBadge: 'Live SDR Workbench v2',
        imagePosition: 'object-[50%_18%]',
    },
    james: {
        displayName: 'James',
        subtitle: 'Legal Intake · Legal Pad',
        liveProof: 'Conducts calm, bounded after-hours intake while organizing facts, dates, and unknowns onto a live Legal Pad.',
        artifactBadge: 'Live Legal Pad',
        imagePosition: 'object-[50%_18%]',
    },
};

const CONCEPT_LABELS: Record<string, { displayName: string; role: string }> = {
    taylor: { displayName: 'Taylor', role: 'B2B Sales SDR Concept' },
    michael: { displayName: 'Michael', role: 'Real Estate Intake' },
    'sarah-netic': { displayName: 'Sarah', role: 'Outbound SDR Concept' },
    morgan: { displayName: 'Morgan', role: 'Field Service Triage' },
    luke: { displayName: 'Luke', role: 'After-Hours Vet Triage' },
    claire: { displayName: 'Claire', role: 'Hospitality Concierge' },
};

function toTitleCaseName(name: string): string {
    return name
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

interface StudioShowcaseSectionProps {
    flagshipAgents: AgentData[];
    conceptAgents: AgentData[];
}

export default function StudioShowcaseSection({
    flagshipAgents,
    conceptAgents,
}: StudioShowcaseSectionProps) {
    return (
        <section
            id="agents"
            aria-labelledby="studio-showcase-heading"
            className={`${styles.root} ${styles.paper} border-b border-[#c9c3b4] px-5 py-20 sm:px-8 sm:py-24`}
        >
            <div className="mx-auto max-w-7xl">
                {/* Section Header */}
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <div className="max-w-2xl">
                        <div className="mb-4 h-[2px] w-12 bg-[#d55538]" aria-hidden="true" />
                        <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.17em] text-[#126e64]`}>
                            Curated Studio Showcase · Built by AI Fusion Labs
                        </p>
                        <h2
                            id="studio-showcase-heading"
                            className={`${styles.display} mt-3 text-[clamp(2.3rem,4.8vw,3.8rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-[#151b19]`}
                        >
                            Four Flagship Studio Demos. Open Now.
                        </h2>
                    </div>
                    <p className="max-w-md text-sm leading-6 text-[#5d645d]">
                        Every room below is a live working studio demonstration—never a scripted video clip or claimed client deployment. Click any room to test voice, live screen work, and handoffs yourself.
                    </p>
                </div>

                {/* 4-Card Flagship Grid */}
                <div
                    className={`mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 ${flagshipAgents.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}
                    data-studio-flagship-grid
                >
                    {flagshipAgents.map((agent) => {
                        const meta = FLAGSHIP_META[agent.slug] ?? {
                            displayName: toTitleCaseName(agent.name),
                            subtitle: agent.role,
                            liveProof: `Working studio demonstration for ${agent.role.toLowerCase()}.`,
                            artifactBadge: 'Live Studio Session',
                            imagePosition: 'object-top',
                        };

                        return (
                            <Link
                                key={agent.slug}
                                href={`/agents/${agent.slug}`}
                                className="group flex flex-col overflow-hidden rounded-[6px] border border-[#c9c3b4] bg-[#fdfbf5] shadow-[0_14px_34px_rgba(21,27,25,.05)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-[#126e64] hover:shadow-[0_22px_46px_rgba(21,27,25,.11)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#126e64] motion-reduce:transform-none"
                            >
                                <div className="relative aspect-[4/4.35] w-full overflow-hidden bg-[#17201d]">
                                    <Image
                                        src={agent.thumbnailSrc}
                                        alt={`${meta.displayName} — ${meta.subtitle}`}
                                        fill
                                        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                                        className={`object-cover ${meta.imagePosition ?? 'object-top'} transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none`}
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,18,16,.24)_0%,transparent_36%,rgba(12,18,16,.58)_100%)]"
                                    />
                                    <span className={`${styles.mono} absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-[2px] border border-white/20 bg-[#101714]/82 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#f8f4e9] backdrop-blur-md`}>
                                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#77ffb2]" />
                                        Studio Demo
                                    </span>
                                    <span className={`${styles.mono} absolute bottom-3 left-3.5 rounded-[2px] bg-[#f8f4e9]/92 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.11em] text-[#151b19]`}>
                                        {meta.artifactBadge}
                                    </span>
                                </div>

                                <div className="flex flex-1 flex-col justify-between p-5">
                                    <div>
                                        <h3 className={`${styles.display} text-2xl font-semibold leading-none tracking-[-0.03em] text-[#151b19]`}>
                                            {meta.displayName}
                                        </h3>
                                        <p className={`${styles.mono} mt-2 text-[10px] font-bold uppercase tracking-[0.13em] text-[#126e64]`}>
                                            {meta.subtitle}
                                        </p>
                                        <p className="mt-3 text-[13px] leading-5 text-[#525953]">
                                            {meta.liveProof}
                                        </p>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between border-t border-[#e5dfd0] pt-3.5 text-xs font-extrabold text-[#151b19] transition-colors group-hover:text-[#126e64]">
                                        <span>Open studio room</span>
                                        <ArrowUpRight aria-hidden="true" size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none" />
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* Compact Secondary Row: More Industry Concepts */}
                {conceptAgents.length > 0 && (
                    <div className="mt-16 border-t border-[#c9c3b4] pt-12" data-studio-concepts-row>
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                            <div>
                                <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#6d736c]`}>
                                    Additional Studio Concepts
                                </p>
                                <h3 className={`${styles.display} mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-[#151b19] sm:text-[1.75rem]`}>
                                    More Industry Concepts
                                </h3>
                            </div>
                            <p className="max-w-md text-xs leading-5 text-[#626861]">
                                Fictional cross-industry studio concepts demonstrating intake, triage, and scheduling flows. Built for exploration—not client affiliations.
                            </p>
                        </div>

                        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                            {conceptAgents.map((agent) => {
                                const concept = CONCEPT_LABELS[agent.slug] ?? {
                                    displayName: toTitleCaseName(agent.name),
                                    role: agent.role,
                                };

                                return (
                                    <Link
                                        key={agent.slug}
                                        href={`/agents/${agent.slug}`}
                                        className="group flex flex-col overflow-hidden rounded-[5px] border border-[#c9c3b4] bg-[#fdfbf5] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#126e64] hover:shadow-[0_12px_26px_rgba(21,27,25,.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#126e64] motion-reduce:transform-none"
                                    >
                                        <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-[#17201d]">
                                            <Image
                                                src={agent.thumbnailSrc}
                                                alt={`${concept.displayName} — ${concept.role}`}
                                                fill
                                                sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 16vw"
                                                className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transform-none"
                                            />
                                            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#101714]/65 via-transparent to-transparent" />
                                            <span className={`${styles.mono} absolute bottom-2 left-2 rounded-[2px] bg-[#101714]/75 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#eee9dc] backdrop-blur-sm`}>
                                                Concept
                                            </span>
                                        </div>
                                        <div className="flex flex-1 flex-col justify-between p-3">
                                            <div>
                                                <p className={`${styles.display} text-base font-semibold leading-tight text-[#151b19]`}>
                                                    {concept.displayName}
                                                </p>
                                                <p className="mt-1 text-[11px] leading-4 text-[#5d645d]">
                                                    {concept.role}
                                                </p>
                                            </div>
                                            <span className={`${styles.mono} mt-2.5 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#126e64] group-hover:underline`}>
                                                Inspect <ArrowRight aria-hidden="true" size={11} />
                                            </span>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
