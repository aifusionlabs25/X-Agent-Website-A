'use client';

import { useState } from 'react';
import {
    Check,
    CheckCircle2,
    Copy,
    FileText,
    Layers,
    Mail,
    Maximize2,
    ShieldCheck,
    Sparkles,
    X,
} from 'lucide-react';
import daniStyles from './DaniEditorial.module.css';

export type DaniWorkspaceTab = 'factory' | 'notes' | 'proof';

export interface DaniLiveTranscriptTurn {
    id: string;
    role: 'user' | 'agent';
    content: string;
    timestamp: string;
}

interface DaniLiveWorkspaceProps {
    activeTab: DaniWorkspaceTab;
    onSelectTab: (tab: DaniWorkspaceTab) => void;
    onClose: () => void;
    turns: DaniLiveTranscriptTurn[];
}

const X_FACTORY_STAGES = [
    {
        step: '01',
        title: 'Role & Boundary Intake',
        tag: 'Zero secrets at intake',
        summary: 'Define the role, brand tone, service scope, and hard off-limits rules before anything is generated.',
        output: 'Signed role specification & off-limits policy',
    },
    {
        step: '02',
        title: 'Bounded Knowledge Bank',
        tag: 'Hashed & fail-closed',
        summary: 'Curate approved company facts into a hashed knowledge bank so the agent states boundaries instead of improvising.',
        output: 'Verified, checksum-pinned knowledge bundle',
    },
    {
        step: '03',
        title: 'Guardrail & Claim Gate',
        tag: 'Deterministic rules',
        summary: 'Enforce pricing boundaries, white-label rules, and intake-only domain locks for legal, medical, or financial topics.',
        output: 'Runtime safety & claim-gate verification',
    },
    {
        step: '04',
        title: 'Multi-Engine Build Line',
        tag: 'Portable across engines',
        summary: 'Compile one governed role cleanly across real-time avatar engines without vendor lock-in or manual prompt drift.',
        output: 'Reproducible real-time avatar package',
    },
    {
        step: '05',
        title: 'Live On-Screen Work Modules',
        tag: 'Work while talking',
        summary: 'Attach interactive side panels — Move Planner, Legal Intake Pad, SDR Workbench, or Live Session Notes.',
        output: 'Interactive live-session workspace',
    },
    {
        step: '06',
        title: 'Red-Team QA & Owner Approval',
        tag: 'TEST READY gate',
        summary: 'Factory Core compiles to TEST READY only and never self-deploys. Launch requires explicit owner sign-off and a kill switch.',
        output: 'Audited release & instant kill switch',
    },
    {
        step: '07',
        title: 'Same-Night Email Follow-Through',
        tag: 'Transcript-first handoff',
        summary: 'After every checked-in session closes, a branded working recap lands in the visitor inbox and a structured summary goes to your team.',
        output: 'Verified post-call email bundle',
    },
] as const;

const STUDIO_MODULES = [
    {
        name: 'Evan — Moving Concierge',
        badge: 'Studio Demo · Live Move Planner',
        summary: 'Greets after-hours visitors, conducts move intake, maps route stops and inventory live on screen, and emails a same-night moving brief.',
        highlights: ['Interactive route & room planner', 'After-hours inquiry capture', 'Same-night structured email'],
    },
    {
        name: 'James — Legal Intake',
        badge: 'Studio Demo · Live Legal Pad',
        summary: 'Captures structured case details onto a live legal pad under strict intake-only guardrails — zero legal advice, clean attorney handoff.',
        highlights: ['Live structured Legal Pad', 'Strict no-advice guardrail', 'Ready for attorney review'],
    },
    {
        name: 'Amy — Enterprise SDR',
        badge: 'Studio Demo · 7-Tool Workbench',
        summary: 'Runs consultative executive discovery with a live solution brief, visual architecture roadmap, and verified post-call follow-through.',
        highlights: ['Live discovery brief & roadmap', 'Fail-closed knowledge bank', '3-lane executive email handoff'],
    },
] as const;

export default function DaniLiveWorkspace({
    activeTab,
    onSelectTab,
    onClose,
    turns,
}: DaniLiveWorkspaceProps) {
    const [selectedStageIndex, setSelectedStageIndex] = useState(0);
    const [manualNotes, setManualNotes] = useState('');
    const [copied, setCopied] = useState(false);

    const activeStage = X_FACTORY_STAGES[selectedStageIndex];

    const handleCopyNotes = async () => {
        const transcriptBlock = turns.length > 0
            ? turns.map((turn) => `${turn.role === 'agent' ? 'Dani' : 'Visitor'}: ${turn.content}`).join('\n')
            : 'No spoken turns captured yet.';
        const combined = [
            'AI Fusion Labs — Live Working Session Notes',
            '',
            manualNotes.trim() ? `Scratchpad:\n${manualNotes.trim()}\n` : '',
            'Live Capture:',
            transcriptBlock,
        ].filter(Boolean).join('\n');

        try {
            await navigator.clipboard.writeText(combined);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(false);
        }
    };

    const formatTime = (iso: string) => {
        try {
            return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } catch {
            return '';
        }
    };

    return (
        <aside
            aria-label="Dani live studio workspace"
            data-dani-workspace={activeTab}
            className={`${daniStyles.root} pointer-events-auto relative z-20 flex h-full w-full flex-col overflow-hidden rounded-[24px] border border-[#151b19]/15 bg-[#f8f4e9] text-[#151b19] shadow-[0_28px_80px_rgba(0,0,0,.5)]`}
        >
            {/* Workspace Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#151b19]/12 bg-[#eee9dc]/80 px-4 py-3 sm:px-6">
                <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#126e64]" aria-hidden="true" />
                    <span className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#126e64]`}>
                        Live Studio Workspace · Demo Preview
                    </span>
                </div>

                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => onSelectTab('factory')}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${activeTab === 'factory' ? 'bg-[#151b19] text-[#f8f4e9]' : 'bg-white/75 text-[#151b19]/80 hover:bg-white'}`}
                    >
                        <Layers size={13} aria-hidden="true" />
                        X Factory
                    </button>
                    <button
                        type="button"
                        onClick={() => onSelectTab('notes')}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${activeTab === 'notes' ? 'bg-[#151b19] text-[#f8f4e9]' : 'bg-white/75 text-[#151b19]/80 hover:bg-white'}`}
                    >
                        <FileText size={13} aria-hidden="true" />
                        Live Notes
                        {turns.length > 0 && (
                            <span className="rounded-full bg-[#d55538] px-1.5 py-0.5 text-[10px] leading-none text-white">
                                {turns.length}
                            </span>
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={() => onSelectTab('proof')}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${activeTab === 'proof' ? 'bg-[#151b19] text-[#f8f4e9]' : 'bg-white/75 text-[#151b19]/80 hover:bg-white'}`}
                    >
                        <Sparkles size={13} aria-hidden="true" />
                        Studio Proof
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Return to full-screen video"
                        className="ml-1 inline-flex items-center gap-1 rounded-full border border-[#151b19]/15 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-[#151b19] transition-colors hover:bg-white"
                    >
                        <Maximize2 size={12} aria-hidden="true" />
                        <span className="hidden sm:inline">Full view</span>
                        <X size={13} aria-hidden="true" className="sm:hidden" />
                    </button>
                </div>
            </div>

            {/* Workspace Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
                {activeTab === 'factory' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-end justify-between gap-2">
                            <div>
                                <p className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#d55538]`}>
                                    X Factory · 7-Stage Governed Build Line
                                </p>
                                <h2 className={`${daniStyles.display} mt-1 text-2xl font-normal tracking-tight text-[#151b19] sm:text-3xl`}>
                                    How an X Agent goes from intake to live launch.
                                </h2>
                            </div>
                            <span className={`${daniStyles.mono} rounded-full border border-[#126e64]/25 bg-[#126e64]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#126e64]`}>
                                48-Hr Preview · Week 2 Live
                            </span>
                        </div>

                        {/* Interactive 7-Stage Pipeline */}
                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                            {X_FACTORY_STAGES.map((stage, index) => {
                                const isActive = index === selectedStageIndex;
                                return (
                                    <button
                                        key={stage.step}
                                        type="button"
                                        onClick={() => setSelectedStageIndex(index)}
                                        className={`rounded-2xl border p-3 text-left transition-all ${isActive
                                            ? 'border-[#126e64] bg-[#151b19] text-[#f8f4e9] shadow-[0_12px_28px_rgba(21,27,25,.18)]'
                                            : 'border-[#151b19]/12 bg-white/80 text-[#151b19] hover:border-[#126e64]/45 hover:bg-white'}`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.15em] ${isActive ? 'text-[#77ffb2]' : 'text-[#d55538]'}`}>
                                                Stage {stage.step}
                                            </span>
                                            <CheckCircle2
                                                size={14}
                                                aria-hidden="true"
                                                className={isActive ? 'text-[#77ffb2]' : 'text-[#126e64]/50'}
                                            />
                                        </div>
                                        <p className="mt-1.5 text-sm font-bold leading-snug">{stage.title}</p>
                                        <p className={`mt-1 text-[11px] ${isActive ? 'text-white/70' : 'text-[#151b19]/60'}`}>
                                            {stage.tag}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Expanded Stage Inspector */}
                        <div className="rounded-2xl border border-[#151b19]/12 bg-white p-4 shadow-sm sm:p-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#126e64]`}>
                                    Stage {activeStage.step} Detail · {activeStage.tag}
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#126e64]">
                                    <ShieldCheck size={14} aria-hidden="true" />
                                    {activeStage.output}
                                </span>
                            </div>
                            <h3 className="mt-2 text-lg font-bold text-[#151b19]">{activeStage.title}</h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#151b19]/80">{activeStage.summary}</p>
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#151b19]/10 pt-3 text-xs text-[#151b19]/65">
                                <span>5–15 minute website snippet install · zero website passwords required.</span>
                                <div className="flex gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedStageIndex((prev) => (prev === 0 ? X_FACTORY_STAGES.length - 1 : prev - 1))}
                                        className="rounded-full border border-[#151b19]/15 px-3 py-1 font-semibold text-[#151b19] hover:bg-[#eee9dc]"
                                    >
                                        Prev
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedStageIndex((prev) => (prev + 1) % X_FACTORY_STAGES.length)}
                                        className="rounded-full bg-[#126e64] px-3 py-1 font-semibold text-white hover:bg-[#0f5c54]"
                                    >
                                        Next stage →
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'notes' && (
                    <div className="grid h-full gap-4 lg:grid-cols-[1.15fr_0.85fr]">
                        {/* Auto-captured live session pad */}
                        <div className="flex flex-col rounded-2xl border border-[#151b19]/12 bg-white p-4 shadow-sm">
                            <div className="flex items-center justify-between gap-2 border-b border-[#151b19]/10 pb-2.5">
                                <div>
                                    <p className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.15em] text-[#126e64]`}>
                                        Live Session Pad
                                    </p>
                                    <h3 className="text-base font-bold text-[#151b19]">Auto-captured conversation notes</h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleCopyNotes}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#151b19]/15 bg-[#f8f4e9] px-3 py-1.5 text-xs font-bold text-[#151b19] hover:bg-[#eee9dc]"
                                >
                                    {copied ? <Check size={13} className="text-[#126e64]" /> : <Copy size={13} />}
                                    {copied ? 'Copied' : 'Copy notes'}
                                </button>
                            </div>

                            <div className="mt-3 max-h-[300px] flex-1 space-y-2.5 overflow-y-auto pr-1">
                                {turns.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-[#151b19]/18 bg-[#f8f4e9]/70 p-4 text-sm text-[#151b19]/65">
                                        Speak with Dani — key exchanges appear here live on screen as the conversation unfolds, illustrating how an X Agent captures structured intake in real time.
                                    </div>
                                ) : (
                                    turns.map((turn) => (
                                        <div
                                            key={turn.id}
                                            className={`rounded-xl border p-3 text-sm ${turn.role === 'agent'
                                                ? 'border-[#126e64]/20 bg-[#126e64]/[0.05]'
                                                : 'border-[#151b19]/10 bg-[#f8f4e9]/80'}`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.14em] ${turn.role === 'agent' ? 'text-[#126e64]' : 'text-[#d55538]'}`}>
                                                    {turn.role === 'agent' ? 'Dani' : 'Visitor'}
                                                </span>
                                                <span className={`${daniStyles.mono} text-[10px] text-[#151b19]/45`}>
                                                    {formatTime(turn.timestamp)}
                                                </span>
                                            </div>
                                            <p className="mt-1 leading-relaxed text-[#151b19]/90">{turn.content}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Working scratchpad + Post-call email status */}
                        <div className="flex flex-col gap-3">
                            <div className="flex flex-1 flex-col rounded-2xl border border-[#151b19]/12 bg-white p-4 shadow-sm">
                                <label
                                    htmlFor="dani-live-scratchpad"
                                    className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.15em] text-[#d55538]`}
                                >
                                    Working Pad (Action Items & Takeaways)
                                </label>
                                <textarea
                                    id="dani-live-scratchpad"
                                    value={manualNotes}
                                    onChange={(e) => setManualNotes(e.target.value)}
                                    placeholder="Jot workflow goals, questions, or follow-up notes during the call..."
                                    className="mt-2 min-h-[140px] flex-1 resize-none rounded-xl border border-[#151b19]/12 bg-[#f8f4e9]/65 p-3 text-sm leading-relaxed text-[#151b19] placeholder:text-[#151b19]/40 focus:border-[#126e64] focus:outline-none"
                                />
                            </div>

                            <div className="rounded-2xl border border-[#126e64]/25 bg-[#126e64]/[0.08] p-3.5">
                                <div className="flex items-start gap-2.5">
                                    <Mail size={16} className="mt-0.5 shrink-0 text-[#126e64]" aria-hidden="true" />
                                    <div className="text-xs leading-relaxed text-[#151b19]/85">
                                        <p className="font-bold text-[#126e64]">Post-Call Email Follow-Through Built In</p>
                                        <p className="mt-0.5">
                                            When checked in with a verified email on the entry screen, Dani automatically sends a branded working recap right after the session closes.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'proof' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-end justify-between gap-2">
                            <div>
                                <p className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#d55538]`}>
                                    Studio Demonstrations · Built on X Factory
                                </p>
                                <h2 className={`${daniStyles.display} mt-1 text-2xl font-normal tracking-tight text-[#151b19] sm:text-3xl`}>
                                    Live on-screen work products across the studio.
                                </h2>
                            </div>
                            <span className={`${daniStyles.mono} rounded-full border border-[#d55538]/25 bg-[#d55538]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#b44329]`}>
                                Pre-Revenue · 3 Founder Pilot Slots
                            </span>
                        </div>

                        <div className="grid gap-3 md:grid-cols-3">
                            {STUDIO_MODULES.map((mod) => (
                                <div
                                    key={mod.name}
                                    className="flex flex-col rounded-2xl border border-[#151b19]/12 bg-white p-4 shadow-sm"
                                >
                                    <span className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.13em] text-[#126e64]`}>
                                        {mod.badge}
                                    </span>
                                    <h3 className="mt-1.5 text-base font-bold text-[#151b19]">{mod.name}</h3>
                                    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#151b19]/75">{mod.summary}</p>
                                    <ul className="mt-3 space-y-1 border-t border-[#151b19]/10 pt-2.5 text-xs font-medium text-[#151b19]/85">
                                        {mod.highlights.map((item) => (
                                            <li key={item} className="flex items-center gap-1.5">
                                                <Check size={12} className="shrink-0 text-[#126e64]" aria-hidden="true" />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>

                        <div className="rounded-2xl border border-[#151b19]/12 bg-[#151b19] p-4 text-[#f8f4e9]">
                            <p className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.15em] text-[#77ffb2]`}>
                                Honest Studio Status
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-white/85">
                                Every showcase agent above is a working studio demonstration built on X Factory — not a live client deployment. Founder Pilots include a discovery call with our team, a branded preview within 48 hours of receiving your materials, and launch in week 2.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </aside>
    );
}
