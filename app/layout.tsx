import type { Metadata } from 'next';
import './globals.css';
import './ai-transparency.css';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import AITransparencyNotice from '@/components/layout/AITransparencyNotice';

export const metadata: Metadata = {
  title: 'AI Fusion Labs · X Agents — Live Voice & Video AI Studio',
  description: 'Working studio demonstrations of real-time voice and video X Agents with live on-screen workflows and structured same-night email handoffs.',
  openGraph: {
    title: 'AI Fusion Labs · X Agents — Live Voice & Video AI Studio',
    description: 'Explore working studio demonstrations of real-time voice and video AI agents with live on-screen workflows and same-night email handoffs.',
    siteName: 'AI Fusion Labs',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#f8f4e9] text-[#151b19] antialiased">
        <SiteHeader />
        {children}
        <SiteFooter />
        <AITransparencyNotice />
      </body>
    </html>
  );
}
