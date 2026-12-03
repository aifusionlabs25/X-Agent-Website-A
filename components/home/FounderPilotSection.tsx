import { ArrowRight, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import styles from './StudioEditorial.module.css';

const PILOT_STEPS = [
    {
        step: '01',
        title: 'Fit Call',
        timing: '30 Minutes',
        description: 'Map where after-hours or intake inquiries stall and decide honestly whether a live X Agent fits—or whether a simpler tool is better.',
    },
    {
        step: '02',
        title: '48-Hr Branded Preview',
        timing: 'Within 48 Hours',
        description: 'Test a working preview grounded in your approved public rules so you hear the tone and boundaries before committing.',
    },
    {
        step: '03',
        title: 'Week 2 Live',
        timing: '5–15 Min Snippet',
        description: 'Add a lightweight embed snippet to your site. Zero website passwords, zero CMS handoffs, and no site rebuild required.',
    },
    {
        step: '04',
        title: 'Weekly 15-Min Tuning',
        timing: 'Every Week',
        description: 'Review real evening handoff summaries together, refine phrasing, and close edge cases directly with the founder.',
    },
    {
        step: '05',
        title: 'Day 90 Review',
        timing: 'Clear Checkpoint',
        description: 'Inspect 90 days of real sessions and handoff quality together—continue, expand scope, or part ways cleanly.',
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
                            Founder Pilot · 3 Slots Max
                        </p>
                        <h2
                            id="founder-pilot-heading"
                            className={`${styles.display} mt-3 text-[clamp(2.3rem,4.7vw,3.8rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-[#f8f4e9]`}
                        >
                            From Fit Call to Live Front Door in Two Weeks.
                        </h2>
                    </div>

                    <div className="max-w-md">
                        <p className="text-sm leading-6 text-[#cad3ce]">
                            AI Fusion Labs is a pre-revenue, founder-led studio capped at three Founder Pilot slots at a time—so every build gets direct engineering, calm guardrails, and honest weekly review.
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-4">
                            <Link
                                href="#beta-signup"
                                className="group inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#f8f4e9] underline decoration-[#d55538] underline-offset-4 transition-colors hover:text-[#9be8ce]"
                            >
                                Request one of 3 slots
                                <ArrowRight aria-hidden="true" size={14} className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                            </Link>
                            <span className={`${styles.mono} inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[#9be8ce]/90`}>
                                <ShieldCheck aria-hidden="true" size={13} />
                                Zero website passwords
                            </span>
                        </div>
                    </div>
                </div>

                {/* 5-Step Horizontal Process */}
                <ol className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
                    {PILOT_STEPS.map((item) => (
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
