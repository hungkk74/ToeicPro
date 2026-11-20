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
    <header className="sticky top-0 z-50 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="h-16 max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Brand Logo & Navigation */}
        <div className="flex items-center">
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
            <span className="font-bold text-lg text-slate-900 tracking-tight">
              Toeic<span className="text-blue-600">Pro</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 ml-8 shrink-0">
            {navItems.map((item) => {
              const active = isItemActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                    active
                      ? 'bg-slate-100 text-slate-900 font-medium'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-normal'
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {showAdminNav && (
              <Link
                href="/admin"
                className={`px-3 py-1.5 rounded-md text-sm transition-colors inline-flex items-center gap-1.5 ${
                  isAdminActive
                    ? 'bg-slate-100 text-blue-600 font-medium'
                    : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50 font-normal'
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
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors relative focus:outline-none cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-blue-600 rounded-full" />
          </button>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {/* User Account Cluster */}
          <div className="flex items-center">
            <UserAccountMenu onRoleResolved={setShowAdminNav} />
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Mở danh mục điều hướng"
            className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-6 py-3 space-y-1 shadow-lg animate-in slide-in-from-top-2 duration-150">
          {navItems.map((item) => {
            const active = isItemActive(item);
            return (
              <Link
                key={`mobile-${item.href}`}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                  active
                    ? 'bg-slate-100 text-slate-900 font-medium'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-normal'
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
              className={`flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                isAdminActive
                  ? 'bg-slate-100 text-blue-600 font-medium'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600 font-normal'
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
