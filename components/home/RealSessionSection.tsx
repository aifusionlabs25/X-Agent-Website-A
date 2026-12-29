'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, FileText, Mail, Radio, ShieldCheck, XCircle } from 'lucide-react';
import styles from './StudioEditorial.module.css';

interface SampleEmail {
    id: string;
    tabLabel: string;
    subject: string;
    timestamp: string;
    toLine: string;
    summary: string;
    confirmedFacts: ReadonlyArray<{ label: string; value: string }>;
    openUnknowns: ReadonlyArray<string>;
    recommendedAction: string;
}

const SAMPLE_EMAILS: ReadonlyArray<SampleEmail> = [
    {
        id: 'moving',
        tabLabel: 'Moving Concierge (Evan)',
        subject: 'After-Hours Move Inquiry · Gilbert → Chandler, AZ · 2BR',
        timestamp: 'Delivered 9:42 PM · 3m 18s live call',
        toLine: 'dispatch@company-inbox.example',
        summary: 'Visitor inquired after hours about a local two-bedroom move with second-floor stairs at origin and flexible mid-month timing.',
        confirmedFacts: [
            { label: 'Route', value: 'Gilbert, AZ → Chandler, AZ (verified on live route map)' },
            { label: 'Access', value: 'Origin: 2nd floor, stairs only · Destination: ground level' },
            { label: 'Inventory', value: '2-bedroom apartment + upright piano noted for crew sizing' },
        ],
        openUnknowns: [
            'Exact move date still choosing between Nov 14 or Nov 15',
            'Packing-materials add-on not yet decided',
        ],
        recommendedAction: 'Call back at 8:30 AM with crew availability and piano-handling quote.',
    },
    {
        id: 'legal',
        tabLabel: 'Legal Intake (James)',
        subject: 'Structured Legal Intake Brief · After-Hours Inquiry',
        timestamp: 'Delivered 10:14 PM · 4m 05s live call',
        toLine: 'intake@lawfirm-inbox.example',
        summary: 'Prospective client requested a consultation regarding a workplace wage dispute and reviewed all captured facts on the live Legal Pad.',
        confirmedFacts: [
            { label: 'Matter Type', value: 'Unpaid final wages / employment inquiry' },
            { label: 'Documentation', value: 'Caller confirmed having final pay stub on hand' },
            { label: 'Callback Window', value: 'Prefers morning callback between 9:00 and 11:00 AM' },
        ],
        openUnknowns: [
            'No legal advice given; attorney conflict check required before representation',
            'Exact termination date not stated during intake',
        ],
        recommendedAction: 'Run conflict check and schedule 15-minute attorney intake callback.',
    },
    {
        id: 'dani',
        tabLabel: 'Solutions Discovery (Dani)',
        subject: 'Working Session Recap · After-Hours Front Door Pilot',
        timestamp: 'Delivered 8:51 PM · 5m 12s live call',
        toLine: 'founder@business-inbox.example',
        summary: 'Operations lead explored replacing static evening web forms with a live voice-and-video intake room grounded in their existing service rules.',
        confirmedFacts: [
            { label: 'Bottleneck', value: '35–40% of high-intent inquiries arrive after 6 PM' },
            { label: 'Deployment', value: 'Wants lightweight web embed with zero CMS passwords' },
            { label: 'Handoff Target', value: 'Structured morning brief to shared ops inbox' },
        ],
        openUnknowns: [
            'Final FAQ document and escalation hours to be shared on Fit Call',
        ],
        recommendedAction: 'Hold 30-minute Fit Call and deliver 48-hour branded preview.',
    },
];

export default function RealSessionSection() {
    const [selectedEmailIdx, setSelectedEmailIdx] = useState(0);
    const activeEmail = SAMPLE_EMAILS[selectedEmailIdx];

    return (
        <section
            id="real-session"
            aria-labelledby="real-session-heading"
            className={`${styles.root} ${styles.paperDeep} border-b border-[#c9c3b4] px-5 py-20 sm:px-8 sm:py-24`}
        >
            <div className="mx-auto max-w-7xl">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <div className="max-w-3xl">
                        <div className="mb-4 h-[2px] w-12 bg-[#d55538]" aria-hidden="true" />
                        <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.17em] text-[#126e64]`}>
                            9:38 PM on Your Website · Inside a Real Session
                        </p>
                        <h2
                            id="real-session-heading"
                            className={`${styles.display} mt-3 text-[clamp(2.25rem,4.5vw,3.65rem)] font-semibold leading-[0.95] tracking-[-0.042em] text-[#151b19]`}
                        >
                            Not a chat bubble. Three tangible moments, end to end.
                        </h2>
                    </div>
                    <p className="max-w-md text-sm leading-6 text-[#555c56]">
                        Every X Agent turns an after-hours visit into a guided conversation, a live on-screen artifact, and a clean morning brief your team can act on immediately.
                    </p>
                </div>

                {/* Before / After Contrast Strip */}
                <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-[6px] border border-[#c9c3b4] bg-[#f8f4e9]/80 p-5">
                        <div className="flex items-center justify-between gap-2">
                            <span className={`${styles.mono} inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#8a4536]`}>
                                <XCircle aria-hidden="true" size={14} />
                                Today at 9:38 PM
                            </span>
                            <span className={`${styles.mono} text-[10px] text-[#6d736c]`}>Static Contact Form</span>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-[#4c534d]">
                            A high-intent visitor lands after hours, sees a cold form or scripted chatbot, gets zero answers, and calls two competitors the next morning.
                        </p>
                    </div>

                    <div className="rounded-[6px] border border-[#126e64]/45 bg-[#151b19] p-5 text-[#f8f4e9] shadow-[0_14px_34px_rgba(21,27,25,.12)]">
                        <div className="flex items-center justify-between gap-2">
                            <span className={`${styles.mono} inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#77ffb2]`}>
                                <CheckCircle2 aria-hidden="true" size={14} />
                                With an X Agent at 9:38 PM
                            </span>
                            <span className={`${styles.mono} text-[10px] text-[#9be8ce]`}>Live Voice + Artifact + Brief</span>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-white/80">
                            They speak naturally for three minutes, watch their exact details take shape live on screen, and your team wakes up to a verified brief ready for callback.
                        </p>
                    </div>
                </div>

                {/* Three Core Moments */}
                <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
                    <article className="flex flex-col justify-between rounded-[6px] border border-[#c9c3b4] bg-[#fdfbf5] p-6 shadow-[0_12px_30px_rgba(21,27,25,.04)]">
                        <div>
                            <div className="flex items-center justify-between gap-3 border-b border-[#e2dccd] pb-3.5">
                                <span className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#d55538]`}>
                                    01 · Live Presence
                                </span>
                                <Radio aria-hidden="true" size={16} className="text-[#126e64]" />
                            </div>
                            <h3 className={`${styles.display} mt-4 text-2xl font-semibold leading-tight tracking-[-0.03em] text-[#151b19]`}>
                                Real-time face &amp; voice grounded in your rules
                            </h3>
                            <p className="mt-2.5 text-sm leading-6 text-[#555c56]">
                                Visitors talk naturally instead of battling web forms. Each agent answers strictly from your approved knowledge and hands edge cases to your team instead of guessing.
                            </p>
                        </div>
                    </article>

                    <article className="flex flex-col justify-between rounded-[6px] border border-[#c9c3b4] bg-[#fdfbf5] p-6 shadow-[0_12px_30px_rgba(21,27,25,.04)]">
                        <div>
                            <div className="flex items-center justify-between gap-3 border-b border-[#e2dccd] pb-3.5">
                                <span className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#d55538]`}>
                                    02 · Live Work on Screen
                                </span>
                                <FileText aria-hidden="true" size={16} className="text-[#126e64]" />
                            </div>
                            <h3 className={`${styles.display} mt-4 text-2xl font-semibold leading-tight tracking-[-0.03em] text-[#151b19]`}>
                                Move Planner, Legal Pad, &amp; Solution Briefs
                            </h3>
                            <p className="mt-2.5 text-sm leading-6 text-[#555c56]">
                                As the conversation unfolds, the agent structures facts live on screen—mapping stops, organizing intake details, and keeping unconfirmed items explicitly separated.
                            </p>
                        </div>
                    </article>

                    <article className="flex flex-col justify-between rounded-[6px] border border-[#c9c3b4] bg-[#fdfbf5] p-6 shadow-[0_12px_30px_rgba(21,27,25,.04)]">
                        <div>
                            <div className="flex items-center justify-between gap-3 border-b border-[#e2dccd] pb-3.5">
                                <span className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#d55538]`}>
                                    03 · Same-Night Handoff
                                </span>
                                <Mail aria-hidden="true" size={16} className="text-[#126e64]" />
                            </div>
                            <h3 className={`${styles.display} mt-4 text-2xl font-semibold leading-tight tracking-[-0.03em] text-[#151b19]`}>
                                Verified morning brief right in your inbox
                            </h3>
                            <p className="mt-2.5 text-sm leading-6 text-[#555c56]">
                                When the call wraps up, your team gets a structured summary separating confirmed facts from open questions—zero password handoffs or messy transcripts to dig through.
                            </p>
                        </div>
                    </article>
                </div>

                {/* Inspectable Sample 7:00 AM Handoff Email (Mic-Off Proof!) */}
                <div className="mt-10 overflow-hidden rounded-[8px] border border-[#bdb6a6] bg-[#fdfbf5] shadow-[0_22px_54px_rgba(21,27,25,.08)]">
                    <div className="flex flex-col justify-between gap-4 border-b border-[#dcd6c7] bg-[#f4efe3] px-5 py-4 sm:flex-row sm:items-center sm:px-7">
                        <div>
                            <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#126e64]`}>
                                Inspect What Lands in Your Inbox · Sample Morning Brief
                            </p>
                            <p className="mt-0.5 text-xs text-[#5d645d]">
                                Browse an illustrative handoff across three workflows—no microphone needed.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Sample morning handoff emails">
                            {SAMPLE_EMAILS.map((email, idx) => (
                                <button
                                    key={email.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={idx === selectedEmailIdx}
                                    onClick={() => setSelectedEmailIdx(idx)}
                                    className={`${styles.mono} rounded-[3px] border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] transition-colors ${
                                        idx === selectedEmailIdx
                                            ? 'border-[#126e64] bg-[#126e64] text-white'
                                            : 'border-[#c9c3b4] bg-white text-[#4c534d] hover:border-[#126e64] hover:text-[#151b19]'
                                    }`}
                                >
                                    {email.tabLabel}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
                        <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e8e2d4] pb-3">
                                <h3 className="text-base font-extrabold text-[#151b19] sm:text-lg">
                                    {activeEmail.subject}
                                </h3>
                                <span className={`${styles.mono} inline-flex items-center gap-1.5 text-[10px] text-[#126e64]`}>
                                    <Clock aria-hidden="true" size={12} />
                                    {activeEmail.timestamp}
                                </span>
                            </div>

                            <p className={`${styles.mono} mt-2.5 text-[11px] text-[#6d736c]`}>
                                To: {activeEmail.toLine} · From: AI Fusion Labs Studio Handoff
                            </p>

                            <p className="mt-4 text-sm leading-6 text-[#3a423e]">
                                {activeEmail.summary}
                            </p>

                            <div className="mt-5">
                                <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.14em] text-[#126e64]`}>
                                    Confirmed During Conversation
                                </p>
                                <dl className="mt-2.5 divide-y divide-[#ebe6da] rounded-[5px] border border-[#e2dccd] bg-[#f8f4e9]/75 px-4">
                                    {activeEmail.confirmedFacts.map((fact) => (
                                        <div key={fact.label} className="grid grid-cols-1 gap-1 py-2.5 text-sm sm:grid-cols-[9rem_minmax(0,1fr)]">
                                            <dt className={`${styles.mono} text-[10px] font-bold uppercase tracking-wider text-[#5d645d]`}>
                                                {fact.label}
                                            </dt>
                                            <dd className="font-semibold text-[#151b19]">{fact.value}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                        </div>

                        <div className="flex flex-col justify-between gap-4 rounded-[6px] border border-[#e2dccd] bg-[#f8f4e9]/75 p-5">
                            <div>
                                <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.14em] text-[#d55538]`}>
                                    Open Unknowns (Never Guessed)
                                </p>
                                <ul className="mt-3 space-y-2 text-sm text-[#4c534d]">
                                    {activeEmail.openUnknowns.map((item) => (
                                        <li key={item} className="flex items-start gap-2">
                                            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d55538]" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="rounded-[4px] border border-[#b8cfc4] bg-[#e5efe9] p-4">
                                <p className={`${styles.mono} flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#126e64]`}>
                                    <ShieldCheck aria-hidden="true" size={13} />
                                    Suggested Morning Action
                                </p>
                                <p className="mt-1.5 text-sm font-semibold leading-5 text-[#151b19]">
                                    {activeEmail.recommendedAction}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
