import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import VocabShell from '@/components/vocab/VocabShell';

export const metadata: Metadata = {
  title: 'Từ vựng TOEIC | TOEIC Pro',
};

export default function VocabLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-slate-50 text-slate-900 antialiased min-h-screen flex flex-col">
      <Navbar />
      <VocabShell>{children}</VocabShell>
      <Footer />
    </div>
  );
}
