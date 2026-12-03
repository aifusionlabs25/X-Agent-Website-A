import type { ReactNode } from 'react';

type LegalPageProps = {
    eyebrow: string;
    title: string;
    description: string;
    children: ReactNode;
};

export default function LegalPage({ eyebrow, title, description, children }: LegalPageProps) {
    return (
        <main className="min-h-screen bg-[#151b19] text-[#eee9dc]">
            <div className="mx-auto max-w-4xl px-6 py-16 sm:px-8 sm:py-24">
                <header className="mb-14 border-b border-white/12 pb-10">
                    <div className="mb-4 h-[2px] w-12 bg-[#d55538]" aria-hidden="true" />
                    <p className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#9be8ce]">
                        {eyebrow}
                    </p>
                    <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#f8f4e9] sm:text-5xl">{title}</h1>
                    <p className="mt-6 max-w-2xl text-base leading-8 text-[#c4ccc7]">{description}</p>
                    <p className="mt-5 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#8d9791]">Effective September 25, 2026</p>
                </header>
                <article className="space-y-12 text-[15px] leading-8 text-[#d6ddd9]">{children}</article>
            </div>
        </main>
    );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#f8f4e9]">{title}</h2>
            {children}
        </section>
    );
}

export function LegalList({ children }: { children: ReactNode }) {
    return <ul className="list-disc space-y-2 pl-6 marker:text-[#9be8ce]">{children}</ul>;
}
