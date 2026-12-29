import type { Metadata } from 'next';
import { Fraunces, IBM_Plex_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import './ai-transparency.css';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import AITransparencyNotice from '@/components/layout/AITransparencyNotice';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-studio-display',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-studio-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  variable: '--font-studio-mono',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'AI Fusion Labs · X Agents — Live Voice & Video AI Studio',
  description:
    'Working studio demonstrations of real-time voice and video X Agents with live on-screen workflows, custom backend integrations, and structured email handoffs delivered within 1–2 minutes.',
  openGraph: {
    title: 'AI Fusion Labs · X Agents — Live Voice & Video AI Studio',
    description:
      'Explore live voice and video X Agents wired with custom backend modules, API/webhook triggers, and structured inbox handoffs delivered in 1–2 minutes.',
    siteName: 'AI Fusion Labs',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${ibmPlexMono.variable} scroll-smooth`}
    >
      <body className="bg-[#f8f4e9] text-[#151b19] antialiased">
        <SiteHeader />
        {children}
        <SiteFooter />
        <AITransparencyNotice />
      </body>
    </html>
  );
}
