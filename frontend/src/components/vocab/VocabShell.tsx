'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import LoginModal from '@/components/account/LoginModal';
import { getCurrentUser } from '@/services/authService';
import XpToast from './XpToast';
import { EmptyState, LoadingBlock } from './VocabUi';

const TABS = [
  { label: 'Tổng quan', href: '/vocab', exact: true },
  { label: 'Học', href: '/vocab/learn' },
  { label: 'Ôn tập', href: '/vocab/review' },
  { label: 'Luyện tập', href: '/vocab/practice' },
  { label: 'Thi đấu', href: '/vocab/challenge' },
  { label: 'Xếp hạng', href: '/vocab/leaderboard' },
  { label: 'Sổ tay', href: '/vocab/notebook' },
];

type Auth = 'checking' | 'signed-in' | 'signed-out';

/** Sub-navigation, sign-in gate and XP toast shared by every /vocab page. */
export default function VocabShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [auth, setAuth] = useState<Auth>('checking');
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    // The mock backend needs no account, so the UI can run without Keycloak.
    if (process.env.NEXT_PUBLIC_VOCAB_MOCK === 'true') {
      setAuth('signed-in');
      return;
    }
    getCurrentUser().then((user) => setAuth(user ? 'signed-in' : 'signed-out'));
    const onAuth = (e: Event) => setAuth((e as CustomEvent<{ user: unknown }>).detail?.user ? 'signed-in' : 'signed-out');
    window.addEventListener('auth-state-changed', onAuth);
    return () => window.removeEventListener('auth-state-changed', onAuth);
  }, []);

  return (
    <main className="flex-1 w-full">
      <nav aria-label="Từ vựng" className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {TABS.map((tab) => {
            const active = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 inline-flex items-center min-h-11 px-3 text-sm whitespace-nowrap border-b-2 transition-colors ${
                  active ? 'border-blue-600 text-slate-900 font-semibold' : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {auth === 'checking' && <LoadingBlock label="Đang kiểm tra đăng nhập" rows={2} />}
        {auth === 'signed-out' && (
          <EmptyState
            title="Đăng nhập để học từ vựng"
            description="Tiến độ học, ôn tập và điểm thử thách được lưu theo tài khoản của bạn."
            action={
              <button type="button" className="btn-primary" onClick={() => setLoginOpen(true)}>
                Đăng nhập
              </button>
            }
          />
        )}
        {auth === 'signed-in' && children}
      </div>

      <LoginModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} onLoginSuccess={() => setLoginOpen(false)} />
      <XpToast />
    </main>
  );
}
