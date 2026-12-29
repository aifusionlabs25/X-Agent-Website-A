'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import styles from '@/components/home/StudioEditorial.module.css';

export default function SiteHeader() {
    const pathname = usePathname();
    if (
        pathname === '/agents/evan'
        || pathname === '/demo/evan'
        || pathname === '/agents/dani'
        || pathname === '/demo/dani'
        || pathname?.startsWith('/studio/')
    ) return null;

    return (
        <header className={`${styles.root} sticky top-0 left-0 right-0 z-50 border-b border-[#c9c3b4]/85 bg-[#f8f4e9]/94 backdrop-blur-md`}>
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
                <Link
                    href="/"
                    className={`${styles.mono} inline-flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#151b19] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#126e64] sm:text-[11px]`}
                >
                    <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#d55538]" />
                    <span>AI FUSION LABS · X AGENTS</span>
                </Link>

                <nav aria-label="Primary navigation" className="flex items-center gap-5 text-[13px] font-semibold text-[#3a423e] sm:gap-7">
                    <Link
                        href="/#agents"
                        className="hidden transition-colors hover:text-[#126e64] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#126e64] sm:inline"
                    >
                        Flagships
                    </Link>
                    <Link
                        href="/#industry-showcase"
                        className="hidden transition-colors hover:text-[#126e64] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#126e64] md:inline"
                    >
                        Industry Showcase
                    </Link>
                    <Link
                        href="/#founder-pilot"
                        className="hidden transition-colors hover:text-[#126e64] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#126e64] lg:inline"
                    >
                        Founder Pilot
                    </Link>
                    <Link
                        href="/#faq"
                        className="hidden transition-colors hover:text-[#126e64] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#126e64] xl:inline"
                    >
                        FAQ
                    </Link>
                    <Link
                        href="/agents/dani"
                        className="group inline-flex min-h-10 items-center gap-2 rounded-[3px] bg-[#126e64] px-4 py-2 text-xs font-extrabold tracking-[0.02em] text-white shadow-[0_8px_22px_rgba(18,110,100,.18)] transition-[transform,background-color,box-shadow] hover:-translate-y-0.5 hover:bg-[#0d5d54] hover:shadow-[0_12px_26px_rgba(18,110,100,.24)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d55538] motion-reduce:transform-none sm:px-5 sm:text-[13px]"
                    >
                        Talk to Dani
                        <ArrowRight aria-hidden="true" size={14} className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                    </Link>
                </nav>
            </div>
        </header>
    );
}
