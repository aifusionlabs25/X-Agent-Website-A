import { CheckCircle2, FileText, Mail, Radio } from 'lucide-react';
import styles from './StudioEditorial.module.css';

export default function RealSessionSection() {
    return (
        <section
            id="real-session"
            aria-labelledby="real-session-heading"
            className={`${styles.root} ${styles.paperDeep} border-b border-[#c9c3b4] px-5 py-20 sm:px-8 sm:py-24`}
        >
            <div className="mx-auto max-w-7xl">
                <div className="max-w-3xl">
                    <div className="mb-4 h-[2px] w-12 bg-[#d55538]" aria-hidden="true" />
                    <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.17em] text-[#126e64]`}>
                        What Happens in a Real Session
                    </p>
                    <h2
                        id="real-session-heading"
                        className={`${styles.display} mt-3 text-[clamp(2.25rem,4.5vw,3.6rem)] font-semibold leading-[0.96] tracking-[-0.04em] text-[#151b19]`}
                    >
                        Not a chat bubble. Three tangible moments, end to end.
                    </h2>
                    <p className="mt-4 max-w-2xl text-[15px] leading-7 text-[#5d645d]">
                        Instead of fabricated quotes or marketing claims, here is the exact sequence every studio demonstration runs when a visitor clicks in after hours.
                    </p>
                </div>

                <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Card 1: Live Presence */}
                    <article className="flex flex-col justify-between rounded-[6px] border border-[#c9c3b4] bg-[#fdfbf5] p-6 shadow-[0_14px_34px_rgba(21,27,25,.05)]">
                        <div>
                            <div className="flex items-center justify-between gap-3 border-b border-[#e2dccd] pb-4">
                                <span className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#d55538]`}>
                                    01 · Live Presence
                                </span>
                                <Radio aria-hidden="true" size={16} className="text-[#126e64]" />
                            </div>
                            <h3 className={`${styles.display} mt-5 text-2xl font-semibold leading-tight tracking-[-0.03em] text-[#151b19]`}>
                                Real-time face &amp; voice grounded in your rules
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-[#5d645d]">
                                Visitors speak naturally instead of filling out a cold web form. Each agent follows your approved knowledge, keeps clear scope boundaries, and hands edge cases to your team instead of guessing.
                            </p>
                        </div>

                        {/* Visual Micro-Mockup: Live Presence State */}
                        <div className="mt-6 rounded-[4px] border border-[#24312c] bg-[#151b19] p-4 text-[#f8f4e9]">
                            <div className="flex items-center justify-between gap-2">
                                <span className={`${styles.mono} inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.14em] text-[#77ffb2]`}>
                                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#77ffb2]" />
                                    Live · Listening
                                </span>
                                <span className={`${styles.mono} text-[9px] uppercase tracking-[0.12em] text-white/55`}>
                                    9:38 PM Local
                                </span>
                            </div>
                            <div className="mt-4 flex items-end gap-1.5 h-8" aria-hidden="true">
                                {[35, 62, 88, 48, 76, 95, 58, 40, 72, 84, 52, 30, 64, 78, 42, 26].map((height, idx) => (
                                    <span
                                        key={idx}
                                        className="flex-1 rounded-full bg-gradient-to-t from-[#126e64] to-[#8be6c8]"
                                        style={{ height: `${height}%`, opacity: idx % 3 === 0 ? 0.95 : 0.65 }}
                                    />
                                ))}
                            </div>
                            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
                                <span className={`${styles.mono} rounded-[2px] bg-white/8 px-2 py-0.5 text-[9px] text-white/80`}>
                                    Approved Knowledge Only
                                </span>
                                <span className={`${styles.mono} rounded-[2px] bg-white/8 px-2 py-0.5 text-[9px] text-white/80`}>
                                    No Invented Quotes
                                </span>
                            </div>
                        </div>
                    </article>

                    {/* Card 2: Live Work on Screen */}
                    <article className="flex flex-col justify-between rounded-[6px] border border-[#c9c3b4] bg-[#fdfbf5] p-6 shadow-[0_14px_34px_rgba(21,27,25,.05)]">
                        <div>
                            <div className="flex items-center justify-between gap-3 border-b border-[#e2dccd] pb-4">
                                <span className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#d55538]`}>
                                    02 · Live Work on Screen
                                </span>
                                <FileText aria-hidden="true" size={16} className="text-[#126e64]" />
                            </div>
                            <h3 className={`${styles.display} mt-5 text-2xl font-semibold leading-tight tracking-[-0.03em] text-[#151b19]`}>
                                Move Planner, Legal Pad, &amp; SDR Workbench
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-[#5d645d]">
                                While the conversation unfolds, the agent structures facts live on screen—mapping stops, capturing inventory or intake details, and keeping unconfirmed items explicitly separated.
                            </p>
                        </div>

                        {/* Visual Micro-Mockup: Live On-Screen Artifact */}
                        <div className="mt-6 rounded-[4px] border border-[#c9c3b4] bg-[#f8f4e9] p-4">
                            <div className="flex items-center justify-between gap-2 border-b border-[#dcd6c7] pb-2.5">
                                <span className={`${styles.mono} text-[9px] font-bold uppercase tracking-[0.14em] text-[#126e64]`}>
                                    Working Artifact · Live
                                </span>
                                <div className="flex gap-1">
                                    <span className={`${styles.mono} rounded-[2px] bg-[#126e64] px-1.5 py-0.5 text-[8px] font-bold uppercase text-white`}>
                                        Route
                                    </span>
                                    <span className={`${styles.mono} rounded-[2px] bg-[#e6e0d2] px-1.5 py-0.5 text-[8px] font-semibold uppercase text-[#5d645d]`}>
                                        Brief
                                    </span>
                                    <span className={`${styles.mono} rounded-[2px] bg-[#e6e0d2] px-1.5 py-0.5 text-[8px] font-semibold uppercase text-[#5d645d]`}>
                                        Pad
                                    </span>
                                </div>
                            </div>
                            <dl className="mt-3 space-y-2 text-xs">
                                <div className="flex items-baseline justify-between gap-2">
                                    <dt className={`${styles.mono} text-[9px] uppercase tracking-[0.1em] text-[#6d736c]`}>Route</dt>
                                    <dd className="font-semibold text-[#151b19]">Gilbert → Chandler, AZ</dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-2">
                                    <dt className={`${styles.mono} text-[9px] uppercase tracking-[0.1em] text-[#6d736c]`}>Access</dt>
                                    <dd className="font-semibold text-[#151b19]">Origin: 2nd-floor stairs</dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-2">
                                    <dt className={`${styles.mono} text-[9px] uppercase tracking-[0.1em] text-[#6d736c]`}>Needs Staff</dt>
                                    <dd className="font-medium text-[#b5482e]">Fragile packing estimate</dd>
                                </div>
                            </dl>
                        </div>
                    </article>

                    {/* Card 3: Same-Night Email Handoff */}
                    <article className="flex flex-col justify-between rounded-[6px] border border-[#c9c3b4] bg-[#fdfbf5] p-6 shadow-[0_14px_34px_rgba(21,27,25,.05)]">
                        <div>
                            <div className="flex items-center justify-between gap-3 border-b border-[#e2dccd] pb-4">
                                <span className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#d55538]`}>
                                    03 · Same-Night Email Handoff
                                </span>
                                <Mail aria-hidden="true" size={16} className="text-[#126e64]" />
                            </div>
                            <h3 className={`${styles.display} mt-5 text-2xl font-semibold leading-tight tracking-[-0.03em] text-[#151b19]`}>
                                Structured evening summary in your inbox
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-[#5d645d]">
                                When the session ends, a clean summary arrives ready for morning follow-up—separating what the visitor stated, open questions, and the exact human action needed next.
                            </p>
                        </div>

                        {/* Visual Mockup: Realistic Owner Evening Summary Email */}
                        <div className="mt-6 rounded-[4px] border border-[#c9c3b4] bg-white p-4 shadow-[0_6px_18px_rgba(21,27,25,.06)]">
                            <div className="flex items-center justify-between gap-2 border-b border-[#ebe6da] pb-2">
                                <span className={`${styles.mono} text-[9px] font-bold uppercase tracking-[0.12em] text-[#151b19]`}>
                                    Owner Inbox · 9:42 PM
                                </span>
                                <span className={`${styles.mono} rounded-[2px] bg-[#e1ebe3] px-1.5 py-0.5 text-[8px] font-bold uppercase text-[#126e64]`}>
                                    Delivered
                                </span>
                            </div>
                            <p className="mt-2.5 text-[12px] font-bold leading-snug text-[#151b19]">
                                [Session Summary] After-Hours Inquiry — Priority Follow-Up
                            </p>
                            <ul className="mt-2.5 space-y-1.5 text-[11px] leading-4 text-[#4c534d]">
                                <li className="flex items-start gap-1.5">
                                    <CheckCircle2 aria-hidden="true" size={12} className="mt-0.5 shrink-0 text-[#126e64]" />
                                    <span><strong className="text-[#151b19]">Visitor shared:</strong> 2-bed townhouse move, early Dec window, callback requested.</span>
                                </li>
                                <li className="flex items-start gap-1.5">
                                    <CheckCircle2 aria-hidden="true" size={12} className="mt-0.5 shrink-0 text-[#d55538]" />
                                    <span><strong className="text-[#151b19]">Human confirm:</strong> Crew pricing &amp; walkthrough slot.</span>
                                </li>
                            </ul>
                            <p className={`${styles.mono} mt-3 border-t border-[#ebe6da] pt-2 text-[8px] uppercase tracking-[0.11em] text-[#70756e]`}>
                                No quote, booking, or commitment made automatically
                            </p>
                        </div>
                    </article>
                </div>
            </div>
        </section>
    );
}
