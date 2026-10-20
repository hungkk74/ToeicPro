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

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#D5D9D2]">
      <div className="h-14 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Brand & Breadcrumb */}
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 flex items-center justify-center shrink-0">
              <Image
                src="/logo.png"
                alt="ToeicPro Logo"
                width={28}
                height={28}
                className="w-full h-full object-contain"
                priority
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="adm-font-serif font-bold text-[17px] text-[#14171A] tracking-tight leading-none">
                Toeic<span className="text-[#2563EB]">Pro</span>
              </span>
            </div>
          </div>

          <div className="h-3.5 w-px bg-[#D5D9D2] hidden sm:block" />

          <div className="hidden sm:flex items-center gap-1.5 text-xs adm-font-mono">
            <span className="text-[#5A6168]">HỆ THỐNG</span>
            <span className="text-[#8C949D]">/</span>
            <span className="font-semibold text-[#14171A] uppercase">{activeTabTitle}</span>
          </div>
        </div>

        {/* Right Tools */}
        <div className="flex items-center gap-3">
          {/* Back to Client App Button */}
          <Link
            href="/"
            className="adm-btn text-xs py-1.5 px-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Trang học viên</span>
          </Link>

          {/* Admin User Info */}
          <div className="flex items-center gap-2.5 pl-3 border-l border-[#D5D9D2]">
            <div className="w-7 h-7 rounded-full bg-[#14171A] text-[#FFFFFF] adm-font-mono text-xs font-semibold flex items-center justify-center shrink-0">
              {initial}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-semibold text-[#14171A] leading-tight">
                {displayName}
              </span>
              <span className="adm-font-mono text-[10px] text-[#8A5A00] leading-tight font-medium">
                ROLE_ADMIN
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
