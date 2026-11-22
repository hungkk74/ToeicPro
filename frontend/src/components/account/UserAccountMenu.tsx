'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, LogOut, LogIn, User, UserPlus, LayoutDashboard, CircleUserRound } from 'lucide-react';
import { getCurrentUser, performLogout } from '@/services/authService';
import { UserAccountDTO } from '@/types/backend';
import AccountManagementModal from './AccountManagementModal';
import LoginModal from './LoginModal';
import RegisterModal from './RegisterModal';

const PRIVILEGED_ROLES = ['ROLE_ADMIN', 'ROLE_STAFF'];

function hasPrivilegedRole(authorities?: string[]): boolean {
  return Boolean(
    authorities?.some((r) => PRIVILEGED_ROLES.includes(r) || r.toUpperCase().includes('ADMIN'))
  );
}

interface UserAccountMenuProps {
  compact?: boolean;
  onRoleResolved?: (isPrivileged: boolean) => void;
}

export default function UserAccountMenu({ compact = false, onRoleResolved }: UserAccountMenuProps) {
  // undefined = auth check still pending; rendering guest buttons then would flash for signed-in users.
  const [user, setUser] = useState<UserAccountDTO | null | undefined>(undefined);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const applyUser = (newUser: UserAccountDTO | null) => {
      setUser(newUser);
      onRoleResolved?.(hasPrivilegedRole(newUser?.authorities));
    };

    getCurrentUser().then(applyUser);

    // authService dispatches this on login, register and logout.
    const handleAuthChange = (e: Event) => {
      applyUser((e as CustomEvent<{ user: UserAccountDTO | null }>).detail?.user || null);
    };

    window.addEventListener('auth-state-changed', handleAuthChange);
    return () => {
      window.removeEventListener('auth-state-changed', handleAuthChange);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    setIsModalOpen(false);
    await performLogout();
  };

  const handleOpenLogin = () => {
    setIsDropdownOpen(false);
    setIsModalOpen(false);
    setIsRegisterModalOpen(false);
    setIsLoginModalOpen(true);
  };

  const handleOpenRegister = () => {
    setIsDropdownOpen(false);
    setIsModalOpen(false);
    setIsLoginModalOpen(false);
    setIsRegisterModalOpen(true);
  };

  const handleOpenAccountManagement = () => {
    setIsDropdownOpen(false);
    setIsModalOpen(true);
  };

  const closeAuthModals = () => {
    setIsLoginModalOpen(false);
    setIsRegisterModalOpen(false);
  };

  const displayName = user ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.login : '';

  const renderTrigger = () => {
    if (user === undefined) {
      return <div className="w-8 h-8 rounded-full bg-slate-100 animate-pulse" aria-hidden="true" />;
    }

    if (!user) {
      if (compact) {
        return (
          <button
            type="button"
            onClick={handleOpenLogin}
            aria-label="Đăng nhập"
            title="Đăng nhập"
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
          </button>
        );
      }
      return (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenLogin}
            className="text-slate-600 hover:text-slate-900 text-sm font-medium px-3 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={handleOpenRegister}
            className="hidden sm:inline-flex bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors cursor-pointer shadow-xs whitespace-nowrap"
          >
            Đăng ký
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => setIsDropdownOpen((prev) => !prev)}
        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors focus:outline-none text-left cursor-pointer group"
        title="Tài khoản học viên - Bấm để mở menu quản lý"
        aria-expanded={isDropdownOpen}
        aria-haspopup="true"
      >
        <div className="w-8 h-8 rounded-full bg-white border border-slate-300 flex items-center justify-center shrink-0 group-hover:border-blue-600 transition-all">
          <CircleUserRound className="w-5 h-5 text-slate-600" />
        </div>
        {!compact && (
          <div className="hidden lg:flex flex-col text-left">
            <span className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 transition-colors leading-tight">
              {displayName}
            </span>
            <span className="text-[10px] text-slate-500 leading-tight">{user.email || 'Target: 950+'}</span>
          </div>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 transition-transform ${isDropdownOpen ? 'rotate-180 text-blue-600' : ''}`}
        />
      </button>
    );
  };

  return (
    <>
      <div className="relative flex items-center gap-2" ref={dropdownRef}>
        {renderTrigger()}

        {isDropdownOpen && user && (
          <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-[4px] border border-slate-200 shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
            <div
              className="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/50 cursor-pointer hover:bg-slate-100/60 transition-colors"
              onClick={handleOpenAccountManagement}
              title="Bấm để xem chi tiết hồ sơ"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white border border-slate-300 flex items-center justify-center shrink-0">
                  <CircleUserRound className="w-5.5 h-5.5 text-slate-600" />
                </div>
                <div className="flex flex-col overflow-hidden">
                  <span className="text-xs font-bold text-slate-900 truncate">{displayName}</span>
                  <span className="text-[11px] text-slate-500 truncate">{user.email || 'Học viên TOEIC Pro'}</span>
                </div>
              </div>
            </div>

            <div className="p-1.5 space-y-0.5">
              <button
                type="button"
                onClick={handleOpenAccountManagement}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-blue-50 hover:text-blue-700 rounded-[4px] w-full text-left transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 text-blue-600" />
                <span className="font-semibold">Quản lý tài khoản</span>
              </button>

              {hasPrivilegedRole(user.authorities) && (
                <Link
                  href="/admin"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center justify-between px-3 py-2 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-[4px] w-full text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <LayoutDashboard className="w-4 h-4 text-blue-600" />
                    <span>Trang Quản Trị Admin</span>
                  </div>
                  <span className="text-[10px] bg-blue-600 text-white font-bold px-1.5 py-0.5 rounded-[3px] uppercase">
                    Admin
                  </span>
                </Link>
              )}

              <div className="h-px bg-slate-100 my-1" />

              <button
                type="button"
                onClick={handleOpenLogin}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 rounded-[4px] w-full text-left transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-slate-500" />
                <span>Đăng nhập tài khoản khác</span>
              </button>

              <button
                type="button"
                onClick={handleOpenRegister}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded-[4px] w-full text-left transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-blue-600" />
                <span>Đăng ký tài khoản mới</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 hover:text-rose-700 rounded-[4px] w-full text-left transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-rose-600" />
                <span>Đăng xuất tài khoản</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <AccountManagementModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={user ?? null}
        onLogout={handleLogout}
        onSwitchAccount={handleOpenLogin}
      />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={closeAuthModals}
        onSwitchToRegister={handleOpenRegister}
      />

      <RegisterModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onRegisterSuccess={closeAuthModals}
        onSwitchToLogin={handleOpenLogin}
      />
    </>
  );
}
