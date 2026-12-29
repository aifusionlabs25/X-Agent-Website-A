'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from '@/components/home/StudioEditorial.module.css';

export default function SiteFooter() {
    const pathname = usePathname();
    if (
        pathname === '/agents/evan'
        || pathname === '/demo/evan'
        || pathname === '/agents/dani'
        || pathname === '/demo/dani'
        || pathname?.startsWith('/studio/')
    ) return null;

    return (
        <footer className={`${styles.root} ${styles.paperDeep} border-t border-[#c9c3b4] px-5 py-14 text-[#151b19] sm:px-8`}>
            <div className="mx-auto max-w-7xl">
                <div className="grid grid-cols-1 gap-10 pb-10 md:grid-cols-[1.35fr_.85fr_.85fr]">
                    <div>
                        <Link
                            href="/"
                            className={`${styles.mono} inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#151b19]`}
                        >
                            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#d55538]" />
                            AI Fusion Labs · X Agents
                        </Link>
                        <p className="mt-4 max-w-sm text-sm leading-6 text-[#5d645d]">
                            Founder-led AI studio building live voice and video X Agents with custom backend integrations and structured email handoffs delivered in 1–2 minutes.
                        </p>
                        <p className={`${styles.mono} mt-4 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#126e64]`}>
                            Founder Pilots Available · Built Directly With the Founder
                        </p>
                    </div>

                    <div>
                        <p className={`${styles.mono} mb-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#5d645d]`}>
                            Studio
                        </p>
                        <nav aria-label="Footer navigation" className="flex flex-col gap-2.5 text-sm font-medium text-[#2c3431]">
                            <Link href="/agents/dani" className="transition-colors hover:text-[#126e64]">
                                Talk to Dani
                            </Link>
                            <Link href="/#agents" className="transition-colors hover:text-[#126e64]">
                                Flagship Workbenches
                            </Link>
                            <Link href="/#industry-showcase" className="transition-colors hover:text-[#126e64]">
                                Industry Showcase
                            </Link>
                            <Link href="/#real-session" className="transition-colors hover:text-[#126e64]">
                                Backend Modules &amp; Handoffs
                            </Link>
                            <Link href="/#founder-pilot" className="transition-colors hover:text-[#126e64]">
                                Founder Pilot
                            </Link>
                        </nav>
                    </div>

                    <div>
                        <p className={`${styles.mono} mb-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#5d645d]`}>
                            Connect &amp; Legal
                        </p>
                        <nav aria-label="External and legal links" className="flex flex-col gap-2.5 text-sm font-medium text-[#2c3431]">
                            <a
                                href="https://x.com/AI_FusionLabs"
                                className="transition-colors hover:text-[#126e64]"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                X (Twitter)
                            </a>
                            <Link href="/#beta-signup" className="transition-colors hover:text-[#126e64]">
                                Request a Founder Pilot
                            </Link>
                        </nav>
                        <div className="mt-5 flex flex-col gap-2 text-xs text-[#5d645d]">
                            <Link href="/privacy" className="underline decoration-[#c9c3b4] underline-offset-4 transition-colors hover:text-[#151b19]">
                                Privacy Policy
                            </Link>
                            <Link href="/terms" className="underline decoration-[#c9c3b4] underline-offset-4 transition-colors hover:text-[#151b19]">
                                Terms of Service
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col items-start justify-between gap-3 border-t border-[#c9c3b4] pt-6 sm:flex-row sm:items-center">
                    <p className="text-xs text-[#5d645d]">
                        © {new Date().getFullYear()} AI Fusion Labs. All rights reserved.
                    </p>
                    <p className={`${styles.mono} text-[10px] uppercase tracking-[0.12em] text-[#6d736c]`}>
                        All showcase rooms are live working studio demonstrations
                    </p>
                </div>
            </div>
        </footer>
    );
}
