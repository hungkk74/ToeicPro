'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Bell, ShieldCheck, Menu, X } from 'lucide-react';
import UserAccountMenu from '@/components/account/UserAccountMenu';

export default function Navbar() {
  const pathname = usePathname();
  const [showAdminNav, setShowAdminNav] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'Trang Chủ', href: '/', exact: true },
    { label: 'Kho Đề Thi', href: '/de-thi', pattern: /^\/(de-thi|exam)/ },
    { label: 'Khóa Học', href: '/khoa-hoc', pattern: /^\/khoa-hoc/ },
  ];

  const isItemActive = (item: { href: string; exact?: boolean; pattern?: RegExp }) => {
    if (item.exact) return pathname === item.href;
    if (item.pattern) return item.pattern.test(pathname);
    return pathname.startsWith(item.href);
  };

  const isAdminActive = pathname.startsWith('/admin');

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="h-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand Logo & Navigation */}
        <div className="flex items-center gap-6 lg:gap-8">
          <Link className="flex items-center gap-2.5 group focus:outline-none" href="/">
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
            <div className="flex flex-col min-w-0">
              <span className="adm-font-serif font-bold text-base text-slate-900 tracking-tight leading-none">
                Toeic<span className="text-blue-600">Pro</span>
              </span>
              <span className="adm-font-mono text-[10px] text-slate-500 tracking-wider mt-0.5 whitespace-nowrap hidden lg:block uppercase">
                Khảo thí &amp; Luyện thi Chuẩn ETS
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 shrink-0">
            {navItems.map((item) => {
              const active = isItemActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-[4px] text-xs sm:text-sm transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'font-bold text-blue-600 bg-blue-50 border border-blue-200/80 shadow-2xs'
                      : 'font-medium text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {showAdminNav && (
              <Link
                href="/admin"
                className={`px-3 py-1.5 rounded-[4px] text-xs sm:text-sm transition-colors inline-flex items-center gap-1.5 ${
                  isAdminActive
                    ? 'font-bold text-blue-600 bg-blue-50 border border-blue-200/80 shadow-2xs'
                    : 'font-medium text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                }`}
              >
                <ShieldCheck className={`w-3.5 h-3.5 ${isAdminActive ? 'text-blue-600' : 'text-slate-500'}`} />
                <span>Quản Trị</span>
              </Link>
            )}
          </nav>
        </div>

        {/* Right Tools: Notification, User Profile, Mobile Hamburger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            aria-label="Thông báo"
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-[4px] transition-colors relative focus:outline-none cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-blue-600 rounded-full" />
          </button>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {/* User Profile */}
          <div className="flex items-center gap-2">
            <UserAccountMenu onRoleResolved={setShowAdminNav} />
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Mở danh mục điều hướng"
            className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-[4px] transition-colors cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-lg animate-in slide-in-from-top-2 duration-150">
          {navItems.map((item) => {
            const active = isItemActive(item);
            return (
              <Link
                key={`mobile-${item.href}`}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2 rounded-[4px] text-xs font-medium transition-colors ${
                  active
                    ? 'font-bold text-blue-600 bg-blue-50 border border-blue-200/80'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'
                }`}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}

          {showAdminNav && (
            <Link
              href="/admin"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center justify-between px-3 py-2 rounded-[4px] text-xs font-medium transition-colors ${
                isAdminActive
                  ? 'font-bold text-blue-600 bg-blue-50 border border-blue-200/80'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'
              }`}
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-slate-500" />
                <span>Quản Trị Hệ Thống</span>
              </div>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
