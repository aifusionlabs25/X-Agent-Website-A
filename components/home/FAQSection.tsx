'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import styles from './StudioEditorial.module.css';

const faqs = [
    {
        question: 'What makes an X Agent different from a standard website chatbot?',
        answer: 'X Agents pair real-time voice and lifelike video with custom backend tooling—live on-screen working surfaces, SDR qualification logic, CRM and API integrations, webhooks, and structured email handoffs delivered to your inbox within 1–2 minutes so your team can act immediately.',
    },
    {
        question: 'How fast do email handoffs and backend triggers fire?',
        answer: 'Structured email summaries, verified intake details, and downstream webhook or CRM actions are typically delivered within 1–2 minutes after the conversation wraps—giving owners and sales reps immediate, actionable context while buyer intent is still high.',
    },
    {
        question: 'How do you keep answers grounded and reduce mistakes?',
        answer: 'Every agent is scoped around approved business knowledge, explicit workflow boundaries, and structured testing. AI can still make mistakes, so important information, quotes, schedules, and legal or operational commitments should always be verified by a person.',
    },
    {
        question: 'Are the showcase agents live client deployments?',
        answer: 'No. Every room on this site is an independent working studio demonstration built by AI Fusion Labs so you can test live voice, lifelike video, on-screen working surfaces, and structured handoffs firsthand before scoping your own build.',
    },
    {
        question: 'How long does a Founder Pilot take to build and launch?',
        answer: 'Timelines depend on your specific scope and backend integrations. Focused front-door or intake demos move quickly, while custom SDR builds with deeper CRM, API, or multi-panel workbench integrations naturally take additional build and testing time. We confirm clear milestones and commercial terms upfront on your Fit Call.',
    },
    {
        question: 'Do I have to hand over website passwords or rebuild my site?',
        answer: 'Never. We never ask for website or CMS passwords. Going live takes a lightweight embed snippet your team or webmaster controls completely.',
    },
    {
        question: 'How are visitor privacy and session boundaries handled?',
        answer: 'Sessions clearly disclose that visitors are speaking with an AI, keep optional email recaps explicitly consented, and advise visitors not to share passwords, payment cards, or sensitive regulated records.',
    },
];

export default function FAQSection() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const toggle = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <section
            id="faq"
            aria-labelledby="faq-heading"
            className={`${styles.root} ${styles.paperDeep} border-b border-[#c9c3b4] px-5 py-20 sm:px-8 sm:py-24`}
        >
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-[minmax(0,.78fr)_minmax(0,1.22fr)] lg:gap-14">
                <div>
                    <div className="mb-4 h-[2px] w-12 bg-[#d55538]" aria-hidden="true" />
                    <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.17em] text-[#126e64]`}>
                        Straight Answers
                    </p>
                    <h2
                        id="faq-heading"
                        className={`${styles.display} mt-3 text-[clamp(2.2rem,4.4vw,3.4rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-[#151b19]`}
                    >
                        Frequently Asked Questions
                    </h2>
                    <p className="mt-4 max-w-sm text-sm leading-6 text-[#5d645d]">
                        Plain answers about how studio demos work, what backend integrations are possible, and how Founder Pilots are scoped.
                    </p>
                </div>

                <div className="divide-y divide-[#c9c3b4] border-y border-[#c9c3b4]">
                    {faqs.map((faq, index) => {
                        const isOpen = openIndex === index;
                        return (
                            <div key={faq.question} className="bg-transparent">
                                <button
                                    type="button"
                                    onClick={() => toggle(index)}
                                    aria-expanded={isOpen}
                                    className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[#126e64] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#126e64]"
                                >
                                    <span className="text-[15px] font-bold leading-snug text-[#151b19]">
                                        {faq.question}
                                    </span>
                                    <ChevronDown
                                        aria-hidden="true"
                                        size={18}
                                        className={`shrink-0 text-[#126e64] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                {isOpen && (
                                    <div className="pb-5 pr-8">
                                        <p className="text-sm leading-7 text-[#4c534d]">
                                            {faq.answer}
                                        </p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
