'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { X, ExternalLink } from 'lucide-react';
import { UserAccountDTO } from '@/types/backend';

interface AccountManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccountDTO | null;
  onLogout: () => void;
}

const ADMIN_ROLES = ['ROLE_ADMIN', 'ROLE_STAFF'];

export default function AccountManagementModal({ isOpen, onClose, user, onLogout }: AccountManagementModalProps) {
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted || !user) return null;

  const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.login;
  const initials = displayName
    .split(/\s+/)
    .slice(-2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
  const authorities = user.authorities || [];
  const isAdmin = authorities.some((r) => ADMIN_ROLES.includes(r) || r.toUpperCase().includes('ADMIN'));

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-900/40 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-dialog-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="account-dialog-title" className="text-lg font-semibold text-slate-900">
            Tài khoản
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="-mr-2 rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex items-center gap-4 rounded-xl bg-blue-50 p-4">
          <span
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-semibold text-white"
          >
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-blue-950">{displayName}</p>
            <p className="truncate text-sm text-blue-800/80">{user.email || 'Chưa có email'}</p>
          </div>
        </div>

        <dl className="mt-5 divide-y divide-slate-100 border-y border-slate-100 text-sm">
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-slate-500">Tên đăng nhập</dt>
            <dd className="font-medium text-slate-900">{user.login}</dd>
          </div>
          {isAdmin && (
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-slate-500">Vai trò</dt>
              <dd className="font-medium text-slate-900">Quản trị viên</dd>
            </div>
          )}
          {isAdmin && (
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-slate-500">Mật khẩu và bảo mật</dt>
              <dd>
                <a
                  href="http://localhost:9080/realms/jhipster/account"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded font-medium text-blue-700 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Mở trang bảo mật
                  <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg px-1 text-sm font-medium text-rose-700 transition-colors hover:text-rose-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Đăng xuất
          </button>
          <Link
            href="/tai-khoan"
            onClick={onClose}
            className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Chỉnh sửa hồ sơ
          </Link>
        </div>
      </div>
    </div>,
    document.body,
  );
}
