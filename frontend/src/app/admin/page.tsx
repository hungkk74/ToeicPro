'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShieldCheck, LogIn, Loader2, ArrowLeft } from 'lucide-react';
import { getCurrentUser } from '@/services/authService';
import { UserAccountDTO } from '@/types/backend';
import AdminHeader from '@/components/admin/AdminHeader';
import AdminSidebar, { AdminTab } from '@/components/admin/AdminSidebar';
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

  const tabTitles: Record<AdminTab, string> = {
    overview: 'Tổng quan hệ thống',
    exams: 'Quản lý đề thi',
    users: 'Quản lý học viên & tài khoản',
    courses: 'Quản lý khóa học',
    services: 'Hạ tầng Microservices',
  };

  if (isLoading) {
    return (
      <div className="adm-shell min-h-screen flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 text-[#14171A] animate-spin" />
        <span className="adm-font-mono text-xs text-[#5A6168]">
          Đang xác thực thông tin tài khoản quản trị...
        </span>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="adm-shell min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#FFFFFF] border-2 border-[#14171A] p-8 text-center space-y-5">
          <div className="w-12 h-12 bg-white border border-[#14171A] text-[#14171A] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <div className="adm-eyebrow">BẢO MẬT HỆ THỐNG</div>
            <h1 className="adm-h2">
              Yêu cầu quyền quản trị
            </h1>
            <p className="text-xs text-[#5A6168] leading-relaxed">
              Trang này dành riêng cho tài khoản có vai trò Quản trị viên (ROLE_ADMIN).
              {user ? (
                <> Tài khoản <strong className="adm-font-mono text-[#14171A] font-semibold">{user.login}</strong> chưa được phân quyền.</>
              ) : (
                <> Vui lòng đăng nhập bằng tài khoản quản trị để tiếp tục.</>
              )}
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(true)}
              className="adm-btn adm-btn-primary w-full justify-center py-2.5"
            >
              <LogIn className="w-4 h-4" />
              <span>Đăng nhập tài khoản Admin</span>
            </button>

            <Link
              href="/"
              className="adm-btn w-full justify-center py-2.5"
            >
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
    <div className="adm-shell flex flex-col min-h-screen">
      <AdminHeader user={user} activeTabTitle={tabTitles[activeTab]} />

      <div className="flex-1 flex">
        <AdminSidebar activeTab={activeTab} onSelectTab={setActiveTab} />

        <main className="flex-1 overflow-y-auto w-full">
          {activeTab === 'overview' && (
            <AdminOverviewTab onNavigateTab={setActiveTab} userCount={4} />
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
