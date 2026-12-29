import { ArrowRight, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import styles from './StudioEditorial.module.css';

const PILOT_PHASES = [
    {
        step: '01',
        title: 'Discovery & Fit Call',
        timing: 'Phase 01 · Scope',
        description:
            'Map where high-intent inquiries or sales qualification stall, identify the exact backend integrations needed (email, CRM, APIs, webhooks), and decide honestly whether an X Agent is the right fit.',
    },
    {
        step: '02',
        title: 'Custom Branded Preview',
        timing: 'Phase 02 · Prototype',
        description:
            'Experience a working preview grounded in your approved knowledge, tone, and qualification boundaries—so you can test live conversations before rolling out to visitors.',
    },
    {
        step: '03',
        title: 'Backend Wiring & Launch',
        timing: 'Phase 03 · Rollout',
        description:
            'Connect your 1–2 minute email handoffs, CRM/API hooks, and live on-screen tools, then go live with a lightweight embed snippet—zero website passwords or site rebuild required.',
    },
    {
        step: '04',
        title: 'Direct Founder Tuning',
        timing: 'Phase 04 · Iterate',
        description:
            'Review live call summaries and handoff quality together, tighten qualification paths, and layer on new backend modules or workflows as your needs evolve.',
    },
];

export default function FounderPilotSection() {
    return (
        <section
            id="founder-pilot"
            aria-labelledby="founder-pilot-heading"
            className={`${styles.root} ${styles.forestBand} border-b border-[#25312c] px-5 py-20 sm:px-8 sm:py-24`}
        >
            <div className="mx-auto max-w-7xl">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <div className="max-w-2xl">
                        <div className="mb-4 h-[2px] w-12 bg-[#d55538]" aria-hidden="true" />
                        <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.17em] text-[#9be8ce]`}>
                            Founder Pilots Available
                        </p>
                        <h2
                            id="founder-pilot-heading"
                            className={`${styles.display} mt-3 text-[clamp(2.3rem,4.7vw,3.8rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-[#f8f4e9]`}
                        >
                            Scoped Around Your Workflow. Built Directly With the Founder.
                        </h2>
                    </div>

                    <div className="max-w-md">
                        <p className="text-sm leading-6 text-[#cad3ce]">
                            Every X Agent is tailored to your specific conversation rules, SDR qualification logic, and backend integrations. Because scope varies from fast single-room intake builds to deeper CRM and API workflows, timelines are agreed upfront based on what you actually need.
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-4">
                            <Link
                                href="#beta-signup"
                                className="group inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#f8f4e9] underline decoration-[#d55538] underline-offset-4 transition-colors hover:text-[#9be8ce]"
                            >
                                Request a Founder Pilot
                                <ArrowRight aria-hidden="true" size={14} className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                            </Link>
                            <span className={`${styles.mono} inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[#9be8ce]/90`}>
                                <ShieldCheck aria-hidden="true" size={13} />
                                Zero website passwords
                            </span>
                        </div>
                    </div>
                </div>

                {/* 4-Phase Flexible Process */}
                <ol className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {PILOT_PHASES.map((item) => (
                        <li
                            key={item.step}
                            className="relative flex flex-col justify-between rounded-[5px] border border-white/12 bg-white/[0.03] p-5 backdrop-blur-sm transition-colors hover:border-[#77ffb2]/35 hover:bg-white/[0.055]"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                                    <span className={`${styles.mono} text-xs font-bold tracking-[0.14em] text-[#d55538]`}>
                                        {item.step}
                                    </span>
                                    <span className={`${styles.mono} text-[9px] font-semibold uppercase tracking-[0.12em] text-[#9be8ce]`}>
                                        {item.timing}
                                    </span>
                                </div>
                                <h3 className={`${styles.display} mt-4 text-xl font-semibold leading-tight tracking-[-0.02em] text-[#f8f4e9]`}>
                                    {item.title}
                                </h3>
                                <p className="mt-2.5 text-[13px] leading-6 text-[#bfc9c3]">
                                    {item.description}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
