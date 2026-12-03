import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ALL_AGENTS } from '@/lib/agents';

interface Props {
    children: ReactNode;
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const agent = ALL_AGENTS.find((item) => item.slug === slug);
    if (!agent) {
        return {
            title: 'Live Session · AI Fusion Labs',
        };
    }

    return {
        title: `${agent.name} · ${agent.role} | AI Fusion Labs`,
    };
}

export default function DemoSlugLayout({ children }: Props) {
    return children;
}
