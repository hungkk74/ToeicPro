'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, LogOut, LogIn, User, LayoutDashboard } from 'lucide-react';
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
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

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
        aria-label={`Tài khoản ${displayName}`}
        aria-expanded={isDropdownOpen}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-lg p-1 text-left transition-colors hover:bg-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white"
        >
          {initials}
        </span>
        {!compact && (
          <span className="hidden max-w-[10rem] truncate text-sm font-medium text-slate-800 lg:block">{displayName}</span>
        )}
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
        />
      </button>
    );
  };

  const menuItem =
    'flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';

  return (
    <>
      <div className="relative flex items-center gap-2" ref={dropdownRef}>
        {renderTrigger()}

        {isDropdownOpen && user && (
          <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
            <div className="mb-1 rounded-lg bg-blue-50 px-3 py-2.5">
              <p className="truncate text-sm font-semibold text-blue-950">{displayName}</p>
              {user.email && <p className="truncate text-sm text-blue-800/80">{user.email}</p>}
            </div>

            <button type="button" role="menuitem" onClick={handleOpenAccountManagement} className={`${menuItem} text-slate-700 hover:bg-blue-50 hover:text-blue-800`}>
              <User aria-hidden="true" className="h-4 w-4 text-blue-600" />
              Quản lý tài khoản
            </button>

            {hasPrivilegedRole(user.authorities) && (
              <Link
                href="/admin"
                role="menuitem"
                onClick={() => setIsDropdownOpen(false)}
                className={`${menuItem} text-slate-700 hover:bg-blue-50 hover:text-blue-800`}
              >
                <LayoutDashboard aria-hidden="true" className="h-4 w-4 text-blue-600" />
                Trang quản trị
              </Link>
            )}

            <button type="button" role="menuitem" onClick={handleOpenLogin} className={`${menuItem} text-slate-700 hover:bg-blue-50 hover:text-blue-800`}>
              <LogIn aria-hidden="true" className="h-4 w-4 text-blue-600" />
              Đăng nhập tài khoản khác
            </button>

            <div className="my-1 h-px bg-slate-100" />
            <button type="button" role="menuitem" onClick={handleLogout} className={`${menuItem} text-rose-700 hover:bg-rose-50`}>
              <LogOut aria-hidden="true" className="h-4 w-4" />
              Đăng xuất
            </button>
          </div>
        )}
      </div>

      <AccountManagementModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={user ?? null}
        onLogout={handleLogout}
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
