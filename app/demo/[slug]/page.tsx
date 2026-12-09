'use client';

import Image from 'next/image';
import { notFound, useRouter } from 'next/navigation';
import { use, useEffect, useState } from 'react';
import { ALL_AGENTS } from '@/lib/agents';
import { AMY_CARA4_VARIANT } from '@/lib/anam/session-config';
import { resolveAnamAudioBridge } from '@/lib/anam/audio-bridge';
import AnamPlayer from '@/components/AnamPlayer';
import AgentQaChat from '@/components/qa/AgentQaChat';
import AmyMemoryAccessGate from '@/components/amy/AmyMemoryAccessGate';
import DaniContactGate from '@/components/dani/DaniContactGate';
import DaniLiveWorkspace from '@/components/dani/DaniLiveWorkspace';
import type { DaniLiveTranscriptTurn, DaniWorkspaceTab } from '@/components/dani/DaniLiveWorkspace';
import { detectDaniWorkspaceIntent } from '@/lib/dani/live-workspace-notes';
import daniStyles from '@/components/dani/DaniEditorial.module.css';
import EvanContactGate from '@/components/evan/EvanContactGate';
import Link from 'next/link';
import { FileText, Layers, LogOut, Mic, MicOff, Sparkles } from 'lucide-react';

interface Props {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default function DemoPage({ params, searchParams }: Props) {
    const { slug } = use(params);
    const resolvedSearchParams = use(searchParams);
    const isQaMode = resolvedSearchParams.qa === '1';
    const router = useRouter();
    const [daniMuted, setDaniMuted] = useState(false);
    const [daniLiveStatus, setDaniLiveStatus] = useState<'connecting' | 'listening' | 'speaking'>('connecting');
    const [daniWorkspaceTab, setDaniWorkspaceTab] = useState<DaniWorkspaceTab | null>(null);
    const [daniFactoryStage, setDaniFactoryStage] = useState<number | undefined>(undefined);
    const [daniAutoOpenReason, setDaniAutoOpenReason] = useState<string | null>(null);
    const [daniLiveTurns, setDaniLiveTurns] = useState<DaniLiveTranscriptTurn[]>([]);

    const agent = ALL_AGENTS.find((a) => a.slug === slug);
    const isDaniAgent = agent?.slug === 'dani';

    useEffect(() => {
        if (!isDaniAgent || isQaMode) return;
        const handleDaniSessionState = (event: Event) => {
            const detail = (event as CustomEvent<{ muted?: boolean; status?: 'connecting' | 'listening' | 'speaking' }>).detail;
            if (!detail) return;
            if (typeof detail.muted === 'boolean') setDaniMuted(detail.muted);
            if (detail.status === 'connecting' || detail.status === 'listening' || detail.status === 'speaking') {
                setDaniLiveStatus(detail.status);
            }
        };
        const handleDaniTranscriptTurn = (event: Event) => {
            const detail = (event as CustomEvent<{ role?: 'user' | 'agent'; content?: string; timestamp?: string }>).detail;
            if (!detail?.content || (detail.role !== 'user' && detail.role !== 'agent')) return;
            const role = detail.role;
            const content = detail.content.trim();
            if (!content) return;
            const timestamp = detail.timestamp || new Date().toISOString();
            setDaniLiveTurns((prev) => {
                const last = prev.at(-1);
                if (last && last.role === role && last.content === content) return prev;
                return [...prev.slice(-49), { id: `${timestamp}-${prev.length}`, role, content, timestamp }];
            });
            const intent = detectDaniWorkspaceIntent(role, content);
            if (intent) {
                if (intent.action === 'close') {
                    setDaniWorkspaceTab(null);
                    setDaniAutoOpenReason(null);
                } else {
                    setDaniWorkspaceTab(intent.tab);
                    if (typeof intent.factoryStageIndex === 'number') {
                        setDaniFactoryStage(intent.factoryStageIndex);
                    }
                    setDaniAutoOpenReason(
                        intent.tab === 'factory'
                            ? 'Synced to X Factory'
                            : intent.tab === 'notes'
                                ? 'Live Solution Pad'
                                : 'Studio Proof',
                    );
                }
            }
        };
        window.addEventListener('xagent:dani-session-state', handleDaniSessionState);
        window.addEventListener('xagent:dani-transcript-turn', handleDaniTranscriptTurn);
        return () => {
            window.removeEventListener('xagent:dani-session-state', handleDaniSessionState);
            window.removeEventListener('xagent:dani-transcript-turn', handleDaniTranscriptTurn);
        };
    }, [isDaniAgent, isQaMode]);

    const toggleDaniWorkspace = (tab: DaniWorkspaceTab) => {
        setDaniAutoOpenReason(null);
        setDaniWorkspaceTab((prev) => (prev === tab ? null : tab));
    };

    if (!agent) return notFound();
    const isEvan = agent.slug === 'evan';
    const isDani = agent.slug === 'dani';

    // Every Amy URL enters the same invitation gate; query parameters cannot
    // select an unprotected legacy experience.
    const isAmyCara4Canary = agent.slug === 'amy';
    const sessionVariant = isAmyCara4Canary ? AMY_CARA4_VARIANT : undefined;

    const rawAudioBridge = Array.isArray(resolvedSearchParams.audioBridge)
        ? resolvedSearchParams.audioBridge[0]
        : resolvedSearchParams.audioBridge;
    const audioBridge = resolveAnamAudioBridge({
        agentSlug: agent.slug,
        isAmyCara4Canary,
        isQaMode,
        requestedAudioBridge: rawAudioBridge,
    });

    const rawReturnUrl = Array.isArray(resolvedSearchParams.returnUrl)
        ? resolvedSearchParams.returnUrl[0]
        : resolvedSearchParams.returnUrl;

    const getReturnHref = () => {
        if (!rawReturnUrl) return `/agents/${agent.slug}`;

        try {
            const url = new URL(rawReturnUrl);
            const allowedHosts = new Set([
                'x-agent-mullins-moving.vercel.app',
                'insight-amy-a.vercel.app',
                'localhost',
                '127.0.0.1',
            ]);

            if ((url.protocol === 'https:' || url.protocol === 'http:') && allowedHosts.has(url.hostname)) {
                return url.toString();
            }
        } catch {
            return `/agents/${agent.slug}`;
        }

        return `/agents/${agent.slug}`;
    };

    const returnHref = getReturnHref();
    const isPrivateReturn = returnHref !== `/agents/${agent.slug}`;
    const displayReturnHref = isDani && !isPrivateReturn
        ? '/agents/dani?session=complete'
        : returnHref;

    const handleClose = () => {
        if (isPrivateReturn) {
            window.location.assign(returnHref);
            return;
        }

        router.push(displayReturnHref);
    };

    const experience = (
        <main
            className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden ${isEvan ? 'bg-[#100718]' : isDani ? `${daniStyles.root} ${daniStyles.sessionTexture} bg-[#08100d]` : 'bg-black'}`}
            data-ai-screen
            data-anam-variant={sessionVariant ?? 'public'}
            data-anam-audio-bridge={audioBridge ?? 'default'}
            data-dani-surface={isDani ? 'live-session' : undefined}
        >
            {isEvan && (
                <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#160925]/88 px-4 py-3 shadow-[0_8px_35px_rgba(0,0,0,.25)] backdrop-blur-md sm:px-6">
                    <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white p-1">
                            <Image
                                src="/agents/thumbnails/Evan Mullins Moving logo.png"
                                alt="Mullins Moving"
                                width={44}
                                height={44}
                                className="h-full w-full object-contain"
                            />
                        </span>
                        <div>
                            <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#ffc857]">Mullins Moving</p>
                            <p className="text-sm font-bold text-white">Live with Evan</p>
                        </div>
                    </div>
                    <span className="hidden items-center gap-2 rounded-full border border-[#ffc857]/20 bg-[#ffc857]/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#ffdc8a] sm:inline-flex">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-[#ffc857]" />
                        Concierge session
                    </span>
                </div>
            )}

            {isDani && !isQaMode && (
                <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-4 px-4 pb-6 pt-[max(1rem,env(safe-area-inset-top))] text-white sm:px-7 sm:pt-[max(1.5rem,env(safe-area-inset-top))] lg:px-10">
                    <div className={`${daniStyles.mono} flex items-center text-[9px] font-bold uppercase tracking-[0.16em] sm:text-[10px]`}>
                        <span aria-hidden="true" className="mr-2.5 h-2 w-2 rounded-full bg-[#d55538]" />
                        AI Fusion Labs / Dani
                    </div>
                    <div className={`${daniStyles.mono} flex items-center gap-2.5 text-[8px] font-semibold uppercase tracking-[0.13em] text-white/75 sm:text-[9px]`}>
                        <span aria-hidden="true" className={`${daniStyles.statusPulse} h-2 w-2 rounded-full bg-[#77ffb2]`} />
                        Working session
                    </div>
                </div>
            )}

            {/* Session-scoped exit control; global marketing navigation stays outside the room. */}
            <div className={`pointer-events-none absolute inset-x-0 z-20 flex items-center justify-center px-4 ${isDani ? 'bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))]' : 'bottom-10'}`}>
                {isDani ? (
                    <div
                        data-dani-control-dock
                        className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/16 bg-[#0b1210]/84 p-1.5 text-white shadow-[0_18px_48px_rgba(0,0,0,.44)] backdrop-blur-xl sm:gap-2 sm:px-2.5 sm:py-2"
                    >
                        <div
                            role="status"
                            aria-live="polite"
                            className={`${daniStyles.mono} hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-white/85 sm:inline-flex`}
                        >
                            <span
                                aria-hidden="true"
                                className={`h-2 w-2 rounded-full ${daniMuted
                                    ? 'bg-[#e8a87c]'
                                    : daniLiveStatus === 'speaking'
                                        ? 'bg-[#f07d5f]'
                                        : daniLiveStatus === 'listening'
                                            ? `${daniStyles.statusPulse} bg-[#77ffb2]`
                                            : 'bg-white/50'}`}
                            />
                            <span>
                                {daniMuted
                                    ? 'Mic muted'
                                    : daniLiveStatus === 'speaking'
                                        ? 'Live · Speaking'
                                        : daniLiveStatus === 'listening'
                                            ? 'Live · Listening'
                                            : 'Connecting'}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => window.dispatchEvent(new Event('xagent:dani-toggle-mute'))}
                            aria-pressed={daniMuted}
                            aria-label={daniMuted ? 'Unmute microphone' : 'Mute microphone'}
                            className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 py-2.5 text-xs font-bold transition-[transform,background-color,border-color,color] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dbffef] motion-reduce:transform-none sm:px-4 sm:text-sm ${daniMuted ? 'border-[#d55538]/65 bg-[#d55538]/25 text-[#ffe1d8] hover:bg-[#d55538]/35' : 'border-white/15 bg-white/[0.07] text-white hover:border-white/30 hover:bg-white/[0.14]'}`}
                        >
                            {daniMuted ? <MicOff aria-hidden="true" size={16} /> : <Mic aria-hidden="true" size={16} />}
                            <span>{daniMuted ? 'Unmute' : 'Mute'}</span>
                        </button>

                        <span aria-hidden="true" className="mx-0.5 hidden h-6 w-px bg-white/14 sm:inline-block" />

                        <button
                            type="button"
                            onClick={() => toggleDaniWorkspace('factory')}
                            aria-pressed={daniWorkspaceTab === 'factory'}
                            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold transition-[transform,background-color,border-color] hover:-translate-y-0.5 motion-reduce:transform-none sm:px-3.5 ${daniWorkspaceTab === 'factory' ? 'border-[#77ffb2]/65 bg-[#126e64] text-white' : 'border-white/15 bg-white/[0.07] text-white/90 hover:border-white/30 hover:bg-white/[0.14]'}`}
                        >
                            <Layers aria-hidden="true" size={14} />
                            <span className="hidden md:inline">X Factory</span>
                            <span className="md:hidden">Build</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => toggleDaniWorkspace('notes')}
                            aria-pressed={daniWorkspaceTab === 'notes'}
                            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold transition-[transform,background-color,border-color] hover:-translate-y-0.5 motion-reduce:transform-none sm:px-3.5 ${daniWorkspaceTab === 'notes' ? 'border-[#77ffb2]/65 bg-[#126e64] text-white' : 'border-white/15 bg-white/[0.07] text-white/90 hover:border-white/30 hover:bg-white/[0.14]'}`}
                        >
                            <FileText aria-hidden="true" size={14} />
                            <span>Notes</span>
                            {daniLiveTurns.length > 0 && (
                                <span className="rounded-full bg-[#d55538] px-1.5 py-0.5 text-[10px] leading-none text-white">
                                    {daniLiveTurns.length}
                                </span>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => toggleDaniWorkspace('proof')}
                            aria-pressed={daniWorkspaceTab === 'proof'}
                            className={`hidden min-h-11 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-[transform,background-color,border-color] hover:-translate-y-0.5 motion-reduce:transform-none sm:inline-flex ${daniWorkspaceTab === 'proof' ? 'border-[#77ffb2]/65 bg-[#126e64] text-white' : 'border-white/15 bg-white/[0.07] text-white/90 hover:border-white/30 hover:bg-white/[0.14]'}`}
                        >
                            <Sparkles aria-hidden="true" size={14} />
                            <span>Proof</span>
                        </button>

                        <span aria-hidden="true" className="mx-0.5 h-6 w-px bg-white/14" />

                        <button
                            type="button"
                            onClick={() => window.dispatchEvent(new Event('xagent:dani-request-end'))}
                            aria-label="End session with Dani"
                            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/18 bg-[#151e1b] px-4 py-2.5 text-xs font-bold text-white transition-[transform,background-color,border-color] hover:-translate-y-0.5 hover:border-[#d55538]/60 hover:bg-[#231917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d55538] motion-reduce:transform-none sm:px-5 sm:text-sm"
                        >
                            <LogOut aria-hidden="true" size={16} />
                            End session
                        </button>
                    </div>
                ) : (
                    <Link
                        href={displayReturnHref}
                        aria-label="Exit session"
                        className={`pointer-events-auto flex min-h-12 items-center gap-2 px-6 py-3 text-sm font-bold backdrop-blur-md transition-[transform,background-color,border-color] focus-visible:outline-2 focus-visible:outline-offset-4 ${isEvan ? 'rounded-xl border border-[#ffc857]/35 bg-[#5d24d6]/80 uppercase tracking-widest text-white shadow-[0_12px_35px_rgba(0,0,0,.3)] hover:scale-105 hover:bg-[#6f34e8] focus-visible:outline-[#ffc857]' : 'rounded-full border border-white/20 bg-black/60 uppercase tracking-widest text-white hover:scale-105 hover:bg-black/80 focus-visible:outline-white'}`}
                    >
                        <LogOut size={18} />
                        Exit
                    </Link>
                )}
            </div>

            {/* The Anam Player takes over the screen (or shifts smoothly into PiP when Dani's live workspace is open) */}
            <div
                className={isDani && !isQaMode && daniWorkspaceTab !== null
                    ? 'fixed left-4 top-16 z-30 h-40 w-32 overflow-hidden rounded-2xl border border-white/25 bg-[#0b1210] shadow-[0_24px_64px_rgba(0,0,0,.62)] transition-all duration-300 ease-out sm:left-6 sm:top-20 sm:h-56 sm:w-44 lg:left-8 lg:top-20 lg:h-[310px] lg:w-[250px] lg:rounded-[24px]'
                    : `relative h-full w-full transition-all duration-300 ease-out ${isEvan ? 'px-4 pb-24 pt-20 sm:px-7 sm:pb-20 sm:pt-20' : ''} ${isQaMode ? 'z-30' : ''}`}
            >
                {agent.personaId ? (
                    isQaMode ? (
                        <AgentQaChat
                            personaId={agent.personaId}
                            agentName={isAmyCara4Canary ? `${agent.name} · Cara 4 canary` : agent.name}
                            sessionVariant={sessionVariant}
                        />
                    ) : (
                        <AnamPlayer
                            personaId={agent.personaId}
                            sessionVariant={sessionVariant}
                            audioBridge={audioBridge}
                            onClose={handleClose}
                        />
                    )
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <p className="text-red-400 font-bold">Neural Link Config Missing for {agent.name}</p>
                    </div>
                )}
            </div>

            {isDani && !isQaMode && daniWorkspaceTab !== null && (
                <div className="pointer-events-none fixed inset-x-0 bottom-24 top-16 z-20 flex px-4 pt-44 sm:px-6 sm:pt-60 lg:bottom-24 lg:top-20 lg:pl-[302px] lg:pr-8 lg:pt-0">
                    <DaniLiveWorkspace
                        activeTab={daniWorkspaceTab}
                        onSelectTab={(tab) => {
                            setDaniAutoOpenReason(null);
                            setDaniWorkspaceTab(tab);
                        }}
                        onClose={() => {
                            setDaniAutoOpenReason(null);
                            setDaniWorkspaceTab(null);
                        }}
                        turns={daniLiveTurns}
                        highlightedStageIndex={daniFactoryStage}
                        autoOpenedReason={daniAutoOpenReason}
                    />
                </div>
            )}

            {/* Cinematic overlay effects */}
            <div className={`pointer-events-none absolute inset-0 z-10 ${isEvan ? 'bg-[radial-gradient(circle_at_center,transparent_42%,rgba(16,7,24,.74)_100%)] ring-1 ring-inset ring-[#ffc857]/15' : isDani ? 'bg-[radial-gradient(circle_at_center,transparent_58%,rgba(5,8,7,.22)_100%)] ring-1 ring-inset ring-white/10' : 'bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)]'}`} />
        </main>
    );

    if (isAmyCara4Canary) return <AmyMemoryAccessGate>{experience}</AmyMemoryAccessGate>;
    if (agent.slug === 'dani') return <DaniContactGate>{experience}</DaniContactGate>;
    if (agent.slug === 'evan') return <EvanContactGate>{experience}</EvanContactGate>;
    return experience;
}
