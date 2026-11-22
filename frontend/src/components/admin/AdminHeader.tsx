'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { UserAccountDTO } from '@/types/backend';

interface AdminHeaderProps {
  user: UserAccountDTO | null;
  activeTabTitle: string;
}

export default function AdminHeader({ user, activeTabTitle }: AdminHeaderProps) {
  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.login
    : 'Quản trị viên';
  const initial = (user?.firstName?.[0] || user?.login?.[0] || 'A').toUpperCase();
  const roleLabel = user?.authorities?.includes('ROLE_ADMIN') ? 'Quản trị viên' : 'Nhân viên';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="h-16 px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <Image src="/logo.png" alt="ToeicPro" width={28} height={28} className="w-7 h-7 object-contain" priority />
            <span className="font-bold text-lg text-slate-900 tracking-tight">
              Toeic<span className="text-blue-600">Pro</span>
            </span>
          </Link>

          <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-500">Quản trị</span>
            <span className="text-slate-300">/</span>
            <span className="font-medium text-slate-900 truncate">{activeTabTitle}</span>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/" className="adm-btn py-1.5 px-3">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Trang học viên</span>
          </Link>

          <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white text-sm font-semibold flex items-center justify-center shrink-0">
              {initial}
            </div>
            <div className="hidden sm:flex flex-col leading-tight">
              <span className="text-sm font-semibold text-slate-900">{displayName}</span>
              <span className="text-xs text-slate-500">{roleLabel}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
