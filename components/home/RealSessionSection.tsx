'use client';

import { useState } from 'react';
import {
    Clock,
    Cpu,
    Database,
    FileText,
    Lock,
    Mail,
    ShieldCheck,
    Webhook,
    Zap,
} from 'lucide-react';
import styles from './StudioEditorial.module.css';

interface BackendModule {
    icon: 'mail' | 'database' | 'webhook' | 'cpu' | 'file' | 'lock';
    tag: string;
    title: string;
    description: string;
}

const BACKEND_MODULES: ReadonlyArray<BackendModule> = [
    {
        icon: 'mail',
        tag: '1–2 Min Delivery',
        title: 'Instant Actionable Inbox Handoffs',
        description:
            'Within one to two minutes of a conversation ending, structured action items, verified facts, and open questions hit the owner’s or sales team’s inbox so you can follow up while intent is hot.',
    },
    {
        icon: 'database',
        tag: 'CRM & REST APIs',
        title: 'Direct CRM & Custom API Integrations',
        description:
            'Wire X Agents directly into your existing stack—creating qualified leads, updating intake records, checking live availability, or calling custom internal endpoints without manual re-entry.',
    },
    {
        icon: 'webhook',
        tag: 'Event-Driven',
        title: 'Webhooks & Automated Workflows',
        description:
            'Trigger real-time webhooks, routing rules, dispatch notifications, or downstream automations the moment a visitor confirms key details or requests follow-up.',
    },
    {
        icon: 'cpu',
        tag: 'SDR Secret Sauce',
        title: 'Deep Sales Qualification & Routing',
        description:
            'Our SDR builds go far beyond scripted Q&A—qualifying deal fit, handling objections from approved playbooks, separating confirmed answers from assumptions, and teeing up your reps with ready-to-close context.',
    },
    {
        icon: 'file',
        tag: 'Live Surfaces',
        title: 'Custom On-Screen Working Tools',
        description:
            'Build interactive Move Planners, Legal Pads, Solution Briefs, route maps, or executive catalogs that populate live on screen in sync with the conversation.',
    },
    {
        icon: 'lock',
        tag: 'Client-Scoped',
        title: 'Guardrails, Access Gates & Memory',
        description:
            'Configure approved knowledge boundaries, optional email OTP or private client allowlists, and returning-visitor memory matched to each client’s security and compliance posture.',
    },
];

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
        subject: 'Live Move Inquiry · Gilbert → Chandler, AZ · 2BR + Piano',
        timestamp: 'Delivered 1 min 38 sec after call · Immediate Action Ready',
        toLine: 'dispatch@company-inbox.example',
        summary:
            'Visitor completed a live 3-minute walkthrough for a local two-bedroom move with second-floor stairs at origin and verified the route live on screen.',
        confirmedFacts: [
            { label: 'Route', value: 'Gilbert, AZ → Chandler, AZ (verified on live route map)' },
            { label: 'Access', value: 'Origin: 2nd floor, stairs only · Destination: ground level' },
            { label: 'Inventory', value: '2-bedroom apartment + upright piano flagged for crew sizing' },
        ],
        openUnknowns: [
            'Exact move date still choosing between Nov 14 or Nov 15',
            'Packing-materials add-on not yet decided',
        ],
        recommendedAction: 'Call back immediately with crew availability and piano-handling estimate while the prospect is still comparing movers.',
    },
    {
        id: 'legal',
        tabLabel: 'Legal Intake (James)',
        subject: 'Qualified Legal Intake Brief · Employment Wage Inquiry',
        timestamp: 'Delivered 1 min 52 sec after call · Immediate Action Ready',
        toLine: 'intake@lawfirm-inbox.example',
        summary:
            'Prospective client completed a structured intake and verified every captured detail on the live Legal Pad before wrapping up.',
        confirmedFacts: [
            { label: 'Matter Type', value: 'Unpaid final wages / employment inquiry' },
            { label: 'Documentation', value: 'Caller confirmed having final pay stub on hand' },
            { label: 'Callback Window', value: 'Available for immediate callback or 9:00–11:00 AM' },
        ],
        openUnknowns: [
            'No legal advice given; attorney conflict check required before representation',
            'Exact termination date not stated during intake',
        ],
        recommendedAction: 'Run conflict check right away and schedule a 15-minute attorney intake call.',
    },
    {
        id: 'sdr',
        tabLabel: 'Enterprise SDR (Amy / Dani)',
        subject: 'Qualified Sales Handoff · High-Intent Discovery Summary',
        timestamp: 'Delivered 1 min 24 sec after call · Webhook + Inbox Synced',
        toLine: 'sales-lead@company-inbox.example',
        summary:
            'Operations leader walked through high-intent qualification criteria, reviewed live architecture notes on screen, and requested direct follow-up.',
        confirmedFacts: [
            { label: 'Pain Point', value: 'High-value inquiries waiting hours for manual qualification' },
            { label: 'Backend Scope', value: 'Needs CRM lead push + instant rep email trigger + custom rules' },
            { label: 'Deployment', value: 'Lightweight embed snippet; zero website passwords required' },
        ],
        openUnknowns: [
            'Final CRM field mapping and team routing rules to be confirmed on scoping call',
        ],
        recommendedAction: 'Follow up within 10 minutes with tailored scoping agenda and custom preview plan.',
    },
];

function ModuleIcon({ type }: { type: BackendModule['icon'] }) {
    const props = { 'aria-hidden': true as const, size: 17, className: 'text-[#126e64]' };
    switch (type) {
        case 'mail':
            return <Mail {...props} />;
        case 'database':
            return <Database {...props} />;
        case 'webhook':
            return <Webhook {...props} />;
        case 'cpu':
            return <Cpu {...props} />;
        case 'file':
            return <FileText {...props} />;
        case 'lock':
            return <Lock {...props} />;
    }
}

export default function RealSessionSection() {
    const [selectedEmailIdx, setSelectedEmailIdx] = useState(0);
    const activeEmail = SAMPLE_EMAILS[selectedEmailIdx];

    return (
        <section
            id="real-session"
            aria-labelledby="backend-engine-heading"
            className={`${styles.root} ${styles.paperDeep} border-b border-[#c9c3b4] px-5 py-20 sm:px-8 sm:py-24`}
        >
            <div className="mx-auto max-w-7xl">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <div className="max-w-3xl">
                        <div className="mb-4 h-[2px] w-12 bg-[#d55538]" aria-hidden="true" />
                        <p className={`${styles.mono} inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#126e64]`}>
                            <Zap aria-hidden="true" size={12} className="text-[#d55538]" />
                            Modular Backend Architecture · Built Per Client
                        </p>
                        <h2
                            id="backend-engine-heading"
                            className={`${styles.display} mt-3 text-[clamp(2.25rem,4.5vw,3.65rem)] font-semibold leading-[0.95] tracking-[-0.042em] text-[#151b19]`}
                        >
                            The Real Secret Sauce Happens Behind the Conversation.
                        </h2>
                    </div>
                    <p className="max-w-md text-sm leading-6 text-[#555c56]">
                        Lifelike voice and video is just the front door. Every X Agent is assembled with client-specific modules—from 1–2 minute inbox handoffs and SDR qualification logic to live API integrations and webhooks.
                    </p>
                </div>

                {/* 6-Module Backend Capabilities Grid */}
                <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {BACKEND_MODULES.map((mod) => (
                        <article
                            key={mod.title}
                            className="flex flex-col justify-between rounded-[6px] border border-[#c9c3b4] bg-[#fdfbf5] p-6 shadow-[0_12px_30px_rgba(21,27,25,.04)] transition-colors hover:border-[#126e64]"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-3 border-b border-[#e5dfd2] pb-3.5">
                                    <span className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.15em] text-[#d55538]`}>
                                        {mod.tag}
                                    </span>
                                    <ModuleIcon type={mod.icon} />
                                </div>
                                <h3 className={`${styles.display} mt-4 text-xl font-semibold leading-snug tracking-[-0.02em] text-[#151b19] sm:text-2xl`}>
                                    {mod.title}
                                </h3>
                                <p className="mt-2.5 text-sm leading-6 text-[#525953]">
                                    {mod.description}
                                </p>
                            </div>
                        </article>
                    ))}
                </div>

                {/* Inspectable 1–2 Minute Actionable Handoff Email */}
                <div className="mt-12 overflow-hidden rounded-[8px] border border-[#bdb6a6] bg-[#fdfbf5] shadow-[0_22px_54px_rgba(21,27,25,.08)]">
                    <div className="flex flex-col justify-between gap-4 border-b border-[#dcd6c7] bg-[#f4efe3] px-5 py-4 sm:flex-row sm:items-center sm:px-7">
                        <div>
                            <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#126e64]`}>
                                In Your Inbox Within 1–2 Minutes · Sample Action Handoff
                            </p>
                            <p className="mt-0.5 text-xs text-[#5d645d]">
                                Inspect the structured summary and action items your team receives moments after a live call ends.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Sample actionable handoff emails">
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
                                <span className={`${styles.mono} inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#126e64]`}>
                                    <Clock aria-hidden="true" size={12} />
                                    {activeEmail.timestamp}
                                </span>
                            </div>

                            <p className={`${styles.mono} mt-2.5 text-[11px] text-[#6d736c]`}>
                                To: {activeEmail.toLine} · From: AI Fusion Labs Instant Handoff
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
                                    Immediate Action Item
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
