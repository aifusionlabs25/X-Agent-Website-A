'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Mail, Mic, Sparkles } from 'lucide-react';
import styles from './StudioEditorial.module.css';

interface StagePreviewRoom {
    id: string;
    roomCode: string;
    name: string;
    role: string;
    headline: string;
    portraitSrc: string;
    portraitPosition: string;
    href: string;
    ctaLabel: string;
    artifactLabel: string;
    artifactSnippet: string;
}

const STAGE_PREVIEW_ROOMS: ReadonlyArray<StagePreviewRoom> = [
    {
        id: 'dani',
        roomCode: 'Room 01 / Dani',
        name: 'Dani',
        role: 'AI Solutions Director',
        headline: 'Ask how a pilot works—or pressure-test your workflow live.',
        portraitSrc: '/agents/thumbnails/dani-x-agent-director-cara4-2026.jpg',
        portraitPosition: 'object-[50%_18%]',
        href: '/agents/dani',
        ctaLabel: 'Step into Dani’s room',
        artifactLabel: 'Live Solution Pad',
        artifactSnippet: 'Frames bottlenecks, maps X Factory build stages, & sends recap in 1–2 min',
    },
    {
        id: 'evan',
        roomCode: 'Room 02 / Evan',
        name: 'Evan',
        role: 'Moving Concierge',
        headline: 'Speak naturally while stops, stairs, and routes map live on screen.',
        portraitSrc: '/agents/thumbnails/Evan Mullins Moving.png',
        portraitPosition: 'object-[50%_18%]',
        href: '/agents/evan',
        ctaLabel: 'Open Evan + Move Planner',
        artifactLabel: 'Move Planner + Map',
        artifactSnippet: 'Gilbert → Chandler, AZ · 2nd-floor stairs · Instant dispatch brief',
    },
    {
        id: 'james',
        roomCode: 'Room 03 / James',
        name: 'James',
        role: 'Legal Intake Specialist',
        headline: 'Calm guided legal intake with confirmed facts vs. open questions.',
        portraitSrc: '/agents/thumbnails/james-knowles-cara4-20261001.png',
        portraitPosition: 'object-[50%_18%]',
        href: '/demo/james',
        ctaLabel: 'Launch James + Legal Pad',
        artifactLabel: 'Live Legal Pad',
        artifactSnippet: 'Separates verified intake facts from unconfirmed details automatically',
    },
    {
        id: 'drea',
        roomCode: 'Room 04 / Drea',
        name: 'Drea',
        role: 'Companion Care · Vision',
        headline: 'Unhurried human-paced companionship with opt-in camera vision.',
        portraitSrc: '/agents/thumbnails/studio-drea-drea.jpg',
        portraitPosition: 'object-[50%_18%]',
        href: '/studio/drea-drea',
        ctaLabel: 'Meet Drea Live',
        artifactLabel: 'Vision-Enabled Care',
        artifactSnippet: '1–2 sentence calm cadence · Privacy-first opt-in camera · Strict guardrails',
    },
];

export default function HeroBillboard() {
    const [activeIdx, setActiveIdx] = useState(0);
    const activeRoom = STAGE_PREVIEW_ROOMS[activeIdx];

    return (
        <section
            aria-labelledby="studio-hero-heading"
            className={`${styles.root} ${styles.paper} overflow-hidden border-b border-[#c9c3b4]`}
        >
            <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 pb-14 pt-8 sm:px-8 sm:pb-18 sm:pt-12 lg:grid-cols-[minmax(0,1.06fr)_minmax(23rem,.94fr)] lg:gap-14 lg:pb-20 lg:pt-12">
                {/* Editorial Copy Column */}
                <div className={styles.entrance}>
                    <div className="mb-4 h-[2px] w-14 bg-[#d55538]" aria-hidden="true" />
                    <p className={`${styles.mono} inline-flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.17em] text-[#126e64] sm:text-[11px]`}>
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#d55538]" />
                        Meet Dani · Live Studio Front Door
                    </p>

                    <h1
                        id="studio-hero-heading"
                        className={`${styles.display} mt-4 max-w-[11ch] text-[clamp(3.15rem,7vw,5.35rem)] font-semibold leading-[0.9] tracking-[-0.048em] text-[#151b19]`}
                    >
                        A Front Door That Never Closes.
                    </h1>

                    <p className="mt-5 max-w-[36rem] text-[15px] leading-7 text-[#48504a] sm:text-[17px] sm:leading-8">
                        AI Fusion Labs builds real-time voice and video X Agents wired directly into your workflows. Visitors speak face-to-face under your approved rules, watch live working surfaces take shape on screen, and trigger structured email handoffs, webhooks, or CRM updates within 1–2 minutes so your team can act immediately.
                    </p>

                    <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                        <Link
                            href="/agents/dani"
                            className="group inline-flex min-h-[3.35rem] items-center justify-center gap-3 rounded-[3px] bg-[#126e64] px-7 text-sm font-extrabold text-white shadow-[0_16px_38px_rgba(18,110,100,.22)] transition-[transform,background-color,box-shadow] hover:-translate-y-0.5 hover:bg-[#0d5d54] hover:shadow-[0_20px_44px_rgba(18,110,100,.28)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d55538] motion-reduce:transform-none"
                        >
                            <Mic aria-hidden="true" size={16} />
                            Talk to Dani Live
                            <ArrowRight aria-hidden="true" size={16} className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
                        </Link>

                        <Link
                            href="#agents"
                            className="inline-flex min-h-[3.35rem] items-center justify-center gap-2.5 rounded-[3px] border border-[#a9a292] bg-white/55 px-6 text-sm font-extrabold text-[#151b19] transition-[transform,border-color,background-color] hover:-translate-y-0.5 hover:border-[#126e64] hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#126e64] motion-reduce:transform-none"
                        >
                            Explore All 9 Live Rooms
                        </Link>
                    </div>

                    <div className="mt-4">
                        <Link
                            href="#real-session"
                            className={`${styles.mono} inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4c534d] underline decoration-[#c9c3b4] underline-offset-4 transition-colors hover:text-[#126e64] hover:decoration-[#126e64]`}
                        >
                            <Mail aria-hidden="true" size={13} className="text-[#126e64]" />
                            See backend integrations &amp; a live 1–2 min inbox handoff
                        </Link>
                    </div>

                    {/* Studio Proof Ledger */}
                    <dl className="mt-9 grid grid-cols-1 gap-4 border-t border-[#c9c3b4] pt-6 sm:grid-cols-3 sm:gap-6">
                        <div>
                            <dt className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.15em] text-[#126e64]`}>
                                9 Open Live Rooms
                            </dt>
                            <dd className="mt-1.5 text-[13px] leading-5 text-[#4c534d]">
                                Real voice &amp; lifelike video demos you can speak with right now—no deck required.
                            </dd>
                        </div>
                        <div>
                            <dt className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.15em] text-[#126e64]`}>
                                Custom Backend Tooling
                            </dt>
                            <dd className="mt-1.5 text-[13px] leading-5 text-[#4c534d]">
                                Live workbenches, CRM &amp; API integrations, webhooks, and SDR qualification tailored per client.
                            </dd>
                        </div>
                        <div>
                            <dt className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.15em] text-[#126e64]`}>
                                1–2 Min Actionable Handoff
                            </dt>
                            <dd className="mt-1.5 text-[13px] leading-5 text-[#4c534d]">
                                Structured recaps and action items hit your inbox within 1–2 minutes so your team can move fast.
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* Interactive Studio Theater Preview Column */}
                <div className={`${styles.entranceDelay1} relative`}>
                    {/* Room Switcher Strip */}
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span className={`${styles.mono} inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-[#5d645d]`}>
                            <Sparkles aria-hidden="true" size={11} className="text-[#d55538]" />
                            Preview Live Rooms
                        </span>
                        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Preview studio rooms">
                            {STAGE_PREVIEW_ROOMS.map((room, idx) => {
                                const isActive = idx === activeIdx;
                                return (
                                    <button
                                        key={room.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => setActiveIdx(idx)}
                                        className={`${styles.mono} rounded-[3px] border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
                                            isActive
                                                ? 'border-[#151b19] bg-[#151b19] text-[#f8f4e9]'
                                                : 'border-[#c9c3b4] bg-[#fdfbf5] text-[#4c534d] hover:border-[#126e64] hover:text-[#151b19]'
                                        }`}
                                    >
                                        {room.name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="relative overflow-hidden rounded-[8px] border border-[#151b19]/20 bg-[#131b18] p-2.5 shadow-[0_32px_80px_rgba(21,27,25,.2)]">
                        <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-[5px] bg-[#18231f]">
                            <Image
                                key={activeRoom.id}
                                src={activeRoom.portraitSrc}
                                alt={`${activeRoom.name} — ${activeRoom.role}`}
                                fill
                                priority
                                className={`object-cover ${activeRoom.portraitPosition} transition-transform duration-500`}
                                sizes="(max-width: 1024px) 100vw, 480px"
                            />

                            {/* Top Theater Strip */}
                            <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-4 sm:p-5">
                                <span className={`${styles.mono} inline-flex items-center gap-2 rounded-[2px] border border-white/15 bg-[#0e1512]/80 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.15em] text-[#e6f7f0] backdrop-blur-md`}>
                                    <span aria-hidden="true" className={`${styles.liveDot} h-1.5 w-1.5 rounded-full bg-[#77ffb2]`} />
                                    Studio Demo · Live
                                </span>
                                <span className={`${styles.mono} rounded-[2px] border border-white/12 bg-[#0e1512]/68 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/85 backdrop-blur-md`}>
                                    {activeRoom.roomCode}
                                </span>
                            </div>

                            {/* Bottom Editorial Caption + Live Artifact Pill */}
                            <Link
                                href={activeRoom.href}
                                className="group absolute inset-x-3 bottom-3 flex flex-col gap-3 rounded-[5px] border border-white/16 bg-[#0b1310]/88 p-4 text-white backdrop-blur-md transition-colors hover:border-[#77ffb2]/50 hover:bg-[#101c17]/94 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dbffef] sm:inset-x-4 sm:bottom-4 sm:p-5"
                            >
                                <div className="flex items-end justify-between gap-4">
                                    <div className="min-w-0">
                                        <p className={`${styles.mono} text-[9px] font-bold uppercase tracking-[0.16em] text-[#c7f0e1]`}>
                                            {activeRoom.name} · {activeRoom.role}
                                        </p>
                                        <p className={`${styles.display} mt-1 text-xl font-semibold leading-tight tracking-[-0.02em] text-white sm:text-2xl`}>
                                            {activeRoom.headline}
                                        </p>
                                    </div>
                                    <span
                                        aria-hidden="true"
                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[3px] bg-[#126e64] text-white transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:bg-[#168478]"
                                    >
                                        <ArrowUpRight size={18} />
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-3 border-t border-white/12 pt-3 text-[11px]">
                                    <div className="min-w-0 truncate text-white/75">
                                        <span className={`${styles.mono} mr-2 rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#9be8ce]`}>
                                            {activeRoom.artifactLabel}
                                        </span>
                                        <span className="hidden sm:inline">{activeRoom.artifactSnippet}</span>
                                    </div>
                                    <span className={`${styles.mono} shrink-0 text-[10px] font-bold uppercase tracking-[0.12em] text-[#77ffb2]`}>
                                        {activeRoom.ctaLabel} →
                                    </span>
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
