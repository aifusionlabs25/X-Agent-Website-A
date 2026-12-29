'use client';

import Link from 'next/link';
import { useState, useRef } from 'react';
import { ArrowRight, CheckCircle2, Mic } from 'lucide-react';
import styles from './StudioEditorial.module.css';

export default function BetaSignupSection() {
    const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
    const formRef = useRef<HTMLFormElement>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setStatus('sending');

        const formData = new FormData(e.currentTarget);
        const data = {
            name: formData.get('name') as string,
            email: formData.get('email') as string,
            company: formData.get('company') as string,
            useCase: formData.get('useCase') as string,
        };

        try {
            const res = await fetch('/api/beta-signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (res.ok) {
                setStatus('success');
                formRef.current?.reset();
            } else {
                setStatus('error');
            }
        } catch {
            setStatus('error');
        }
    };

    return (
        <section
            id="beta-signup"
            aria-labelledby="founder-pilot-form-heading"
            className={`${styles.root} ${styles.paper} px-5 py-20 sm:px-8 sm:py-24`}
        >
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-[minmax(0,.92fr)_minmax(0,1.08fr)] lg:gap-14">
                {/* Founder Pilots Column */}
                <div className="flex flex-col justify-between">
                    <div>
                        <div className="mb-4 h-[2px] w-12 bg-[#d55538]" aria-hidden="true" />
                        <p className={`${styles.mono} inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#126e64]`}>
                            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#d55538]" />
                            Founder Pilots Available
                        </p>
                        <h2
                            id="founder-pilot-form-heading"
                            className={`${styles.display} mt-3 max-w-[13ch] text-[clamp(2.35rem,4.8vw,3.9rem)] font-semibold leading-[0.94] tracking-[-0.045em] text-[#151b19]`}
                        >
                            Request a Founder Pilot.
                        </h2>
                        <p className="mt-4 max-w-lg text-[15px] leading-7 text-[#525953]">
                            Tell us where inbound inquiries, sales qualification, or intake workflows need faster follow-through. We&apos;ll start with a focused Fit Call to map your exact rules, backend integrations, and realistic build timeline.
                        </p>

                        <dl className="mt-8 space-y-3 border-t border-[#c9c3b4] pt-6 text-sm">
                            <div className="flex items-start gap-3">
                                <CheckCircle2 aria-hidden="true" size={16} className="mt-1 shrink-0 text-[#126e64]" />
                                <div>
                                    <dt className="font-bold text-[#151b19]">Direct founder engineering &amp; custom modules</dt>
                                    <dd className="text-[13px] leading-5 text-[#5d645d]">Built around your exact rules—from 1–2 minute email handoffs to CRM, API, and webhook triggers.</dd>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <CheckCircle2 aria-hidden="true" size={16} className="mt-1 shrink-0 text-[#126e64]" />
                                <div>
                                    <dt className="font-bold text-[#151b19]">Zero website passwords required</dt>
                                    <dd className="text-[13px] leading-5 text-[#5d645d]">Deploys via a lightweight embed snippet your team controls—no CMS handoffs or site rebuild.</dd>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <CheckCircle2 aria-hidden="true" size={16} className="mt-1 shrink-0 text-[#126e64]" />
                                <div>
                                    <dt className="font-bold text-[#151b19]">Clear scope &amp; timeline before commercial terms</dt>
                                    <dd className="text-[13px] leading-5 text-[#5d645d]">Realistic build milestones, one-time build fee, and ongoing monthly rate agreed upfront once scope is verified.</dd>
                                </div>
                            </div>
                        </dl>
                    </div>

                    <div className="mt-8 rounded-[5px] border border-[#c9c3b4] bg-[#eee9dc]/75 p-5">
                        <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.15em] text-[#126e64]`}>
                            Prefer to test it live first?
                        </p>
                        <p className="mt-1.5 text-sm leading-6 text-[#4c534d]">
                            Ask Dani directly about how a Founder Pilot works and whether an X Agent fits your workflow.
                        </p>
                        <Link
                            href="/agents/dani"
                            className="group mt-3.5 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.11em] text-[#151b19] underline decoration-[#126e64] underline-offset-4 transition-colors hover:text-[#126e64]"
                        >
                            <Mic aria-hidden="true" size={14} className="text-[#126e64]" />
                            Talk to Dani right now
                            <ArrowRight aria-hidden="true" size={14} className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                        </Link>
                    </div>
                </div>

                {/* Editorial Request Form */}
                <div className="rounded-[6px] border border-[#c9c3b4] bg-[#fdfbf5] p-6 shadow-[0_20px_50px_rgba(21,27,25,.07)] sm:p-9">
                    <div className="mb-6 flex items-center justify-between border-b border-[#e2dccd] pb-4">
                        <span className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.15em] text-[#151b19]`}>
                            Founder Pilot Intake
                        </span>
                        <span className={`${styles.mono} rounded-[2px] bg-[#e1ebe3] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#126e64]`}>
                            Open for Scoping
                        </span>
                    </div>

                    {status === 'success' ? (
                        <div className="rounded-[4px] border border-[#b8cfc4] bg-[#e1ebe3]/75 p-8 text-left">
                            <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#126e64]`}>
                                Request Received
                            </p>
                            <h3 className={`${styles.display} mt-2 text-3xl font-semibold leading-tight text-[#151b19]`}>
                                You&apos;re on the Founder Pilot list.
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-[#3a423e]">
                                Thank you for reaching out. We&apos;ll follow up directly to schedule a Fit Call and map the right modules, integrations, and timeline for your workflow.
                            </p>
                            <div className="mt-6 flex flex-wrap gap-3">
                                <Link
                                    href="/agents/dani"
                                    className="inline-flex min-h-11 items-center gap-2 rounded-[3px] bg-[#126e64] px-5 text-xs font-extrabold text-white transition-colors hover:bg-[#0d5d54]"
                                >
                                    Talk to Dani while you wait
                                    <ArrowRight aria-hidden="true" size={14} />
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setStatus('idle')}
                                    className="inline-flex min-h-11 items-center rounded-[3px] border border-[#a9a292] px-4 text-xs font-bold text-[#151b19] transition-colors hover:border-[#126e64]"
                                >
                                    Submit another inquiry
                                </button>
                            </div>
                        </div>
                    ) : (
                        <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="signup-name" className={`${styles.mono} mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#313936]`}>
                                        Name
                                    </label>
                                    <input
                                        id="signup-name"
                                        name="name"
                                        type="text"
                                        required
                                        className="h-12 w-full rounded-[3px] border border-[#bdb6a6] bg-[#f8f4e9]/70 px-4 text-sm text-[#151b19] outline-none transition-[border-color,background-color,box-shadow] placeholder:text-[#7a8078] hover:bg-white focus-visible:border-[#126e64] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#126e64]/20"
                                        placeholder="Your name"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="signup-email" className={`${styles.mono} mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#313936]`}>
                                        Work Email
                                    </label>
                                    <input
                                        id="signup-email"
                                        name="email"
                                        type="email"
                                        required
                                        className="h-12 w-full rounded-[3px] border border-[#bdb6a6] bg-[#f8f4e9]/70 px-4 text-sm text-[#151b19] outline-none transition-[border-color,background-color,box-shadow] placeholder:text-[#7a8078] hover:bg-white focus-visible:border-[#126e64] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#126e64]/20"
                                        placeholder="you@company.com"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="signup-company" className={`${styles.mono} mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#313936]`}>
                                    Company &amp; Role
                                </label>
                                <input
                                    id="signup-company"
                                    name="company"
                                    type="text"
                                    required
                                    className="h-12 w-full rounded-[3px] border border-[#bdb6a6] bg-[#f8f4e9]/70 px-4 text-sm text-[#151b19] outline-none transition-[border-color,background-color,box-shadow] placeholder:text-[#7a8078] hover:bg-white focus-visible:border-[#126e64] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#126e64]/20"
                                    placeholder="Acme Services · Owner / Managing Partner"
                                />
                            </div>

                            <div>
                                <label htmlFor="signup-usecase" className={`${styles.mono} mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#313936]`}>
                                    Primary Workflow
                                </label>
                                <select
                                    id="signup-usecase"
                                    name="useCase"
                                    required
                                    className="h-12 w-full rounded-[3px] border border-[#bdb6a6] bg-[#f8f4e9]/70 px-4 text-sm text-[#151b19] outline-none transition-[border-color,background-color,box-shadow] hover:bg-white focus-visible:border-[#126e64] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#126e64]/20"
                                >
                                    <option value="">Select a workflow...</option>
                                    <option value="Sales SDR">Live Sales SDR Qualification &amp; Routing</option>
                                    <option value="After-Hours Front Door">After-Hours Front Door &amp; Instant Intake</option>
                                    <option value="Customer Intake">Structured Intake + CRM / API / Webhook Handoff</option>
                                    <option value="Lead Nurturing">Lead Capture &amp; 1–2 Min Inbox Follow-Up</option>
                                    <option value="Support Triage">Service Triage &amp; Concierge Guidance</option>
                                    <option value="Other">Custom X Agent Build</option>
                                </select>
                            </div>

                            {status === 'error' && (
                                <p role="alert" className="border-l-4 border-[#b63d2b] bg-[#f1ded5] px-4 py-3 text-xs font-medium text-[#742a20]">
                                    Something went wrong submitting your request. Please try again.
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={status === 'sending'}
                                className="inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2.5 rounded-[3px] bg-[#126e64] px-6 text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(18,110,100,.16)] transition-[transform,background-color,box-shadow] hover:-translate-y-0.5 hover:bg-[#0d5d54] hover:shadow-[0_16px_36px_rgba(18,110,100,.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d55538] disabled:translate-y-0 disabled:cursor-wait disabled:opacity-60 motion-reduce:transform-none"
                            >
                                {status === 'sending' ? 'Submitting request...' : 'Request a Founder Pilot'}
                                {status !== 'sending' && <ArrowRight aria-hidden="true" size={16} />}
                            </button>

                            <p className="text-[11px] leading-5 text-[#6d736c]">
                                No spam and no automated commitment. We reply directly to schedule a Fit Call.
                            </p>
                        </form>
                    )}
                </div>
            </div>
        </section>
    );
}
