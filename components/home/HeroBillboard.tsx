'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Mic } from 'lucide-react';
import styles from './StudioEditorial.module.css';

export default function HeroBillboard() {
    return (
        <section
            aria-labelledby="studio-hero-heading"
            className={`${styles.root} ${styles.paper} overflow-hidden border-b border-[#c9c3b4]`}
        >
            <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 pb-16 pt-10 sm:px-8 sm:pb-20 sm:pt-14 lg:grid-cols-[minmax(0,1.08fr)_minmax(22rem,.92fr)] lg:gap-14 lg:pb-24 lg:pt-16">
                {/* Editorial Copy Column */}
                <div className={styles.entrance}>
                    <div className="mb-5 h-[2px] w-14 bg-[#d55538]" aria-hidden="true" />
                    <p className={`${styles.mono} inline-flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.17em] text-[#126e64] sm:text-[11px]`}>
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#d55538]" />
                        Meet Dani · Live Studio Front Door
                    </p>

                    <h1
                        id="studio-hero-heading"
                        className={`${styles.display} mt-4 max-w-[11ch] text-[clamp(3.1rem,7.2vw,5.4rem)] font-semibold leading-[0.9] tracking-[-0.05em] text-[#151b19]`}
                    >
                        A Front Door That Never Closes.
                    </h1>

                    <p className="mt-6 max-w-[37rem] text-[15px] leading-7 text-[#4c534d] sm:text-[17px] sm:leading-8">
                        AI Fusion Labs builds real-time voice and video X Agents for after-hours intake and live front-door conversations. Visitors talk face-to-face under your approved rules, watch real working artifacts take shape on screen, and trigger a structured same-night email handoff to your inbox.
                    </p>

                    <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                        <Link
                            href="/agents/dani"
                            className="group inline-flex min-h-[3.35rem] items-center justify-center gap-3 rounded-[3px] bg-[#126e64] px-7 text-sm font-extrabold text-white shadow-[0_16px_38px_rgba(18,110,100,.2)] transition-[transform,background-color,box-shadow] hover:-translate-y-0.5 hover:bg-[#0d5d54] hover:shadow-[0_20px_44px_rgba(18,110,100,.28)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d55538] motion-reduce:transform-none"
                        >
                            <Mic aria-hidden="true" size={16} />
                            Talk to Dani
                            <ArrowRight aria-hidden="true" size={16} className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
                        </Link>

                        <Link
                            href="#agents"
                            className="inline-flex min-h-[3.35rem] items-center justify-center gap-2.5 rounded-[3px] border border-[#a9a292] bg-white/45 px-7 text-sm font-extrabold text-[#151b19] transition-[transform,border-color,background-color] hover:-translate-y-0.5 hover:border-[#126e64] hover:bg-white/80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#126e64] motion-reduce:transform-none"
                        >
                            Explore Studio Demos
                        </Link>
                    </div>

                    {/* Studio Proof Ledger */}
                    <dl className="mt-10 grid grid-cols-1 gap-4 border-t border-[#c9c3b4] pt-6 sm:grid-cols-3 sm:gap-6">
                        <div>
                            <dt className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.15em] text-[#126e64]`}>
                                Live Voice + Video
                            </dt>
                            <dd className="mt-1.5 text-[13px] leading-5 text-[#4c534d]">
                                Working studio demos you can speak with right now—no deck required.
                            </dd>
                        </div>
                        <div>
                            <dt className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.15em] text-[#126e64]`}>
                                Live Work on Screen
                            </dt>
                            <dd className="mt-1.5 text-[13px] leading-5 text-[#4c534d]">
                                Route maps, legal pads, and executive briefs assembled during the call.
                            </dd>
                        </div>
                        <div>
                            <dt className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.15em] text-[#d55538]`}>
                                Founder Pilot · 3 Slots
                            </dt>
                            <dd className="mt-1.5 text-[13px] leading-5 text-[#4c534d]">
                                Pre-revenue studio taking at most three pilot partners directly with the founder.
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* Framed Studio Portrait Theater */}
                <div className={`${styles.entranceDelay1} relative`}>
                    <div className="relative overflow-hidden rounded-[6px] border border-[#c9c3b4] bg-[#151b19] p-2.5 shadow-[0_28px_72px_rgba(21,27,25,.16)] sm:p-3">
                        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[3px] bg-[#17201d] sm:aspect-[10/11] lg:aspect-[4/4.85]">
                            <Image
                                src="/agents/thumbnails/dani-x-agent-director-cara4-2026.jpg"
                                alt="Dani, AI Solutions Director at AI Fusion Labs"
                                fill
                                priority
                                sizes="(max-width: 1023px) 100vw, 44vw"
                                className="object-cover object-[52%_20%]"
                            />
                            <div
                                aria-hidden="true"
                                className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,17,15,.22)_0%,rgba(11,17,15,0)_28%,rgba(11,17,15,.18)_58%,rgba(11,17,15,.9)_100%)]"
                            />

                            {/* Top Theater Strip */}
                            <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-4 sm:p-5">
                                <span className={`${styles.mono} inline-flex items-center gap-2 rounded-[2px] border border-white/15 bg-[#0e1512]/78 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.15em] text-[#e6f7f0] backdrop-blur-md`}>
                                    <span aria-hidden="true" className={`${styles.liveDot} h-1.5 w-1.5 rounded-full bg-[#77ffb2]`} />
                                    Studio Demo · Live
                                </span>
                                <span className={`${styles.mono} rounded-[2px] border border-white/12 bg-[#0e1512]/65 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/80 backdrop-blur-md`}>
                                    Room 01 / Dani
                                </span>
                            </div>

                            {/* Bottom Editorial Caption Card */}
                            <Link
                                href="/agents/dani"
                                className="group absolute inset-x-3 bottom-3 flex items-end justify-between gap-4 rounded-[4px] border border-white/15 bg-[#0e1512]/82 p-4 text-white backdrop-blur-md transition-colors hover:border-[#77ffb2]/45 hover:bg-[#121d19]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dbffef] sm:inset-x-4 sm:bottom-4 sm:p-5"
                            >
                                <div className="min-w-0">
                                    <p className={`${styles.mono} text-[9px] font-bold uppercase tracking-[0.16em] text-[#c7f0e1]`}>
                                        Dani · AI Solutions Director
                                    </p>
                                    <p className={`${styles.display} mt-1 text-xl font-semibold leading-tight tracking-[-0.02em] text-white sm:text-2xl`}>
                                        Ask how a pilot works—or pressure-test your workflow.
                                    </p>
                                    <p className="mt-1.5 text-xs leading-5 text-white/72">
                                        Start as a guest or request a structured email recap after closing.
                                    </p>
                                </div>
                                <span
                                    aria-hidden="true"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[3px] bg-[#f8f4e9] text-[#151b19] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
                                >
                                    <ArrowUpRight size={18} />
                                </span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
