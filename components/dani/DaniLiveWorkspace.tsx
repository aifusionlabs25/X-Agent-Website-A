'use client';

import { useMemo, useState } from 'react';
import {
    Check,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Copy,
    FileText,
    Layers,
    Mail,
    Maximize2,
    ShieldCheck,
    Sparkles,
    X,
} from 'lucide-react';
import { buildDaniStructuredBrief } from '@/lib/dani/live-workspace-notes';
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
    highlightedStageIndex?: number;
    autoOpenedReason?: string | null;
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
        summary: 'Attach interactive side panels — Move Planner, Legal Intake Pad, SDR Workbench, or Live Solution Pad.',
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
    highlightedStageIndex,
    autoOpenedReason,
}: DaniLiveWorkspaceProps) {
    const [manualStageIndex, setManualStageIndex] = useState<number | null>(null);
    const [manualNotes, setManualNotes] = useState('');
    const [showTranscript, setShowTranscript] = useState(false);
    const [copied, setCopied] = useState(false);

    const selectedStageIndex = manualStageIndex ?? highlightedStageIndex ?? 0;
    const activeStage = X_FACTORY_STAGES[selectedStageIndex] ?? X_FACTORY_STAGES[0];
    const brief = useMemo(() => buildDaniStructuredBrief(turns), [turns]);
    const totalNotesCount =
        brief.workflow.length + brief.bottlenecks.length + brief.governance.length + brief.nextSteps.length;

    const handleCopyBrief = async () => {
        const formatSection = (title: string, items: { text: string }[]) =>
            items.length > 0 ? `${title}:\n${items.map((i) => `- ${i.text}`).join('\n')}` : '';

        const combined = [
            'AI Fusion Labs — Live Solution Pad',
            '',
            formatSection('Workflow & Vertical', brief.workflow),
            formatSection('Bottlenecks & Edge Cases', brief.bottlenecks),
            formatSection('Guardrails & Governance', brief.governance),
            formatSection('Next Steps & Follow-Through', brief.nextSteps),
            manualNotes.trim() ? `Additional Notes:\n${manualNotes.trim()}` : '',
        ].filter(Boolean).join('\n\n');

        try {
            await navigator.clipboard.writeText(combined || 'AI Fusion Labs — Live Solution Pad (no notes captured yet)');
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(false);
        }
    };

    const noteSections = [
        { key: 'workflow', label: '01 · Workflow & Vertical', accent: 'text-[#126e64]', items: brief.workflow, empty: 'Listening for industry, target use case, or workflow goals…' },
        { key: 'bottlenecks', label: '02 · Bottlenecks & Edge Cases', accent: 'text-[#d55538]', items: brief.bottlenecks, empty: 'Listening for conversion gaps, after-hours drop-offs, or handoff issues…' },
        { key: 'governance', label: '03 · Guardrails & Governance', accent: 'text-[#126e64]', items: brief.governance, empty: 'Listening for boundary rules, compliance limits, or human-control requirements…' },
        { key: 'nextSteps', label: '04 · Next Steps & Pilot Scope', accent: 'text-[#d55538]', items: brief.nextSteps, empty: 'Listening for discovery call, 48-hr preview, or email recap actions…' },
    ] as const;

    return (
        <aside
            aria-label="Dani live studio workspace"
            data-dani-workspace={activeTab}
            className={`${daniStyles.root} pointer-events-auto relative z-20 flex h-full w-full flex-col overflow-hidden rounded-[24px] border border-[#151b19]/15 bg-[#f8f4e9] text-[#151b19] shadow-[0_28px_80px_rgba(0,0,0,.5)]`}
        >
            {/* Workspace Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#151b19]/12 bg-[#eee9dc]/85 px-4 py-3 sm:px-6">
                <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#126e64]" aria-hidden="true" />
                    <span className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#126e64]`}>
                        {autoOpenedReason ? `Live Workspace · ${autoOpenedReason}` : 'Live Studio Workspace'}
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
                        Solution Pad
                        {totalNotesCount > 0 && (
                            <span className="rounded-full bg-[#d55538] px-1.5 py-0.5 text-[10px] leading-none text-white">
                                {totalNotesCount}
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

                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                            {X_FACTORY_STAGES.map((stage, index) => {
                                const isActive = index === selectedStageIndex;
                                return (
                                    <button
                                        key={stage.step}
                                        type="button"
                                        onClick={() => setManualStageIndex(index)}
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
                                        onClick={() => setManualStageIndex((selectedStageIndex === 0 ? X_FACTORY_STAGES.length - 1 : selectedStageIndex - 1))}
                                        className="rounded-full border border-[#151b19]/15 px-3 py-1 font-semibold text-[#151b19] hover:bg-[#eee9dc]"
                                    >
                                        Prev
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setManualStageIndex((selectedStageIndex + 1) % X_FACTORY_STAGES.length)}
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
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <p className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#d55538]`}>
                                    Live Solution Pad · Auto-Structured Intake
                                </p>
                                <h2 className={`${daniStyles.display} mt-1 text-2xl font-normal tracking-tight text-[#151b19] sm:text-3xl`}>
                                    Structured working notes, built as you talk.
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={handleCopyBrief}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#151b19]/15 bg-white px-3.5 py-2 text-xs font-bold text-[#151b19] shadow-sm hover:bg-[#eee9dc]"
                            >
                                {copied ? <Check size={13} className="text-[#126e64]" /> : <Copy size={13} />}
                                {copied ? 'Brief copied' : 'Copy structured brief'}
                            </button>
                        </div>

                        {/* 4-Quadrant Structured Legal-Pad Style Brief */}
                        <div className="grid gap-3 md:grid-cols-2">
                            {noteSections.map((section) => (
                                <div
                                    key={section.key}
                                    className="flex flex-col rounded-2xl border border-[#151b19]/12 bg-white p-4 shadow-sm"
                                >
                                    <div className="flex items-center justify-between gap-2 border-b border-[#151b19]/10 pb-2">
                                        <span className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.14em] ${section.accent}`}>
                                            {section.label}
                                        </span>
                                        <span className={`${daniStyles.mono} text-[10px] text-[#151b19]/45`}>
                                            {section.items.length} {section.items.length === 1 ? 'note' : 'notes'}
                                        </span>
                                    </div>
                                    {section.items.length === 0 ? (
                                        <p className="mt-2.5 text-xs italic leading-relaxed text-[#151b19]/45">
                                            {section.empty}
                                        </p>
                                    ) : (
                                        <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#151b19]/90">
                                            {section.items.map((item) => (
                                                <li key={item.id} className="flex items-start gap-2">
                                                    <span
                                                        aria-hidden="true"
                                                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${item.source === 'visitor' ? 'bg-[#d55538]' : 'bg-[#126e64]'}`}
                                                    />
                                                    <span>{item.text}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Scratchpad + Email Follow-Through Footer */}
                        <div className="grid gap-3 lg:grid-cols-[1.2fr_0.8fr]">
                            <div className="rounded-2xl border border-[#151b19]/12 bg-white p-3.5 shadow-sm">
                                <label
                                    htmlFor="dani-live-scratchpad"
                                    className={`${daniStyles.mono} text-[10px] font-bold uppercase tracking-[0.14em] text-[#151b19]/60`}
                                >
                                    Your Own Scratchpad (Optional)
                                </label>
                                <textarea
                                    id="dani-live-scratchpad"
                                    rows={2}
                                    value={manualNotes}
                                    onChange={(e) => setManualNotes(e.target.value)}
                                    placeholder="Add your own takeaways, vertical notes, or follow-up questions…"
                                    className="mt-1.5 w-full resize-none rounded-xl border border-[#151b19]/12 bg-[#f8f4e9]/70 px-3 py-2 text-xs leading-relaxed text-[#151b19] placeholder:text-[#151b19]/40 focus:border-[#126e64] focus:outline-none"
                                />
                            </div>

                            <div className="flex flex-col justify-between gap-2 rounded-2xl border border-[#126e64]/25 bg-[#126e64]/[0.08] p-3.5">
                                <div className="flex items-start gap-2.5">
                                    <Mail size={15} className="mt-0.5 shrink-0 text-[#126e64]" aria-hidden="true" />
                                    <div className="text-xs leading-relaxed text-[#151b19]/85">
                                        <p className="font-bold text-[#126e64]">Post-Call Email Recap Active</p>
                                        <p className="mt-0.5">
                                            Checked-in sessions automatically receive a branded working summary after closing.
                                        </p>
                                    </div>
                                </div>
                                {turns.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setShowTranscript((prev) => !prev)}
                                        className="inline-flex items-center gap-1 self-start text-[11px] font-semibold text-[#126e64] hover:underline"
                                    >
                                        {showTranscript ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                        {showTranscript ? 'Hide raw transcript' : `View raw transcript (${turns.length})`}
                                    </button>
                                )}
                            </div>
                        </div>

                        {showTranscript && turns.length > 0 && (
                            <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-2xl border border-[#151b19]/10 bg-white/75 p-3 text-xs">
                                {turns.map((turn) => (
                                    <p key={turn.id} className="leading-relaxed text-[#151b19]/80">
                                        <strong className={turn.role === 'agent' ? 'text-[#126e64]' : 'text-[#d55538]'}>
                                            {turn.role === 'agent' ? 'Dani' : 'Visitor'}:
                                        </strong>{' '}
                                        {turn.content}
                                    </p>
                                ))}
                            </div>
                        )}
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
