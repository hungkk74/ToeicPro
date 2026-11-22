'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShieldCheck, LogIn, Loader2, ArrowLeft } from 'lucide-react';
import { getCurrentUser } from '@/services/authService';
import { UserAccountDTO } from '@/types/backend';
import AdminHeader from '@/components/admin/AdminHeader';
import AdminSidebar, { AdminTab, NAV_ITEMS } from '@/components/admin/AdminSidebar';
import AdminOverviewTab from '@/components/admin/AdminOverviewTab';
import AdminExamsTab from '@/components/admin/AdminExamsTab';
import AdminUsersTab from '@/components/admin/AdminUsersTab';
import AdminCoursesTab from '@/components/admin/AdminCoursesTab';
import AdminServicesTab from '@/components/admin/AdminServicesTab';
import LoginModal from '@/components/account/LoginModal';

export default function AdminPage() {
  const [user, setUser] = useState<UserAccountDTO | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  useEffect(() => {
    getCurrentUser()
      .then((u) => {
        setUser(u);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const handleLoginSuccess = (newUser: UserAccountDTO) => {
    setUser(newUser);
    setIsLoginModalOpen(false);
  };

  const isAdmin = Boolean(
    user?.authorities?.some((r) => ['ROLE_ADMIN', 'ROLE_STAFF'].includes(r) || r.toUpperCase().includes('ADMIN'))
  );

  const activeTabTitle = NAV_ITEMS.find((item) => item.id === activeTab)?.label ?? '';

  if (isLoading) {
    return (
      <div className="adm-shell flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 text-slate-400 animate-spin" />
        <span className="text-sm text-slate-500">Đang kiểm tra quyền quản trị...</span>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="adm-shell flex items-center justify-center p-4 bg-slate-50">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl shadow-xs p-8 text-center">
          <div className="w-12 h-12 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">Yêu cầu quyền quản trị</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Trang này dành cho tài khoản Quản trị viên.
            {user ? (
              <> Tài khoản <strong className="font-semibold text-slate-900">{user.login}</strong> chưa được phân quyền.</>
            ) : (
              <> Vui lòng đăng nhập bằng tài khoản quản trị để tiếp tục.</>
            )}
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(true)}
              className="adm-btn adm-btn-primary w-full justify-center"
            >
              <LogIn className="w-4 h-4" />
              <span>Đăng nhập tài khoản quản trị</span>
            </button>

            <Link href="/" className="adm-btn w-full justify-center">
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại trang học viên</span>
            </Link>
          </div>
        </div>

        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </div>
    );
  }

  return (
    <div className="adm-shell flex flex-col">
      <AdminHeader user={user} activeTabTitle={activeTabTitle} />

      <div className="flex-1 flex flex-col md:flex-row">
        <AdminSidebar activeTab={activeTab} onSelectTab={setActiveTab} />

        <main className="flex-1 min-w-0">
          {activeTab === 'overview' && (
            <AdminOverviewTab onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'exams' && <AdminExamsTab />}
          {activeTab === 'users' && <AdminUsersTab />}
          {activeTab === 'courses' && <AdminCoursesTab />}
          {activeTab === 'services' && <AdminServicesTab />}
        </main>
      </div>

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
