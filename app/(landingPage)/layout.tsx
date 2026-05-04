import type { Metadata } from 'next';
import LandingCursor from '@/components/LandingCursor';
import Header from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'DGIT Electronic Document and Correspondence Management System',
  description:
    'Professional digital correspondence, workflow automation, traceability, and reporting for the Direction Generale des Infrastructures des Transports.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function LandingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="landing-shell min-h-screen bg-slate-50 text-slate-900">
      <LandingCursor />
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
