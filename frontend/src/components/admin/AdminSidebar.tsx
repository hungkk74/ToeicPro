'use client';

import {
  LayoutDashboard,
  FileText,
  Users,
  GraduationCap,
  Server,
  Shield,
} from 'lucide-react';

export type AdminTab = 'overview' | 'exams' | 'users' | 'courses' | 'services';

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
}

export default function AdminSidebar({ activeTab, onSelectTab }: AdminSidebarProps) {
  const navItems: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Tổng quan hệ thống', icon: LayoutDashboard },
    { id: 'exams', label: 'Quản lý đề thi', icon: FileText },
    { id: 'users', label: 'Quản lý học viên', icon: Users },
    { id: 'courses', label: 'Quản lý khóa học', icon: GraduationCap },
    { id: 'services', label: 'Hạ tầng Microservices', icon: Server },
  ];

  return (
    <aside className="w-64 bg-white border-r border-[#D5D9D2] flex flex-col shrink-0 min-h-[calc(100vh-3.5rem)]">
      {/* Navigation Links */}
      <nav className="p-3.5 space-y-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[4px] text-[13px] transition-all cursor-pointer text-left ${
                isActive
                  ? 'bg-[#2563EB] text-[#FFFFFF] font-semibold shadow-xs'
                  : 'text-[#14171A] hover:bg-[#EAECE6] font-medium'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#FFFFFF]' : 'text-[#5A6168]'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="pt-5 mt-5 border-t border-[#D5D9D2]">
          <div className="adm-font-mono px-3 text-[11px] font-semibold text-[#5A6168] uppercase tracking-wider mb-2">
            Dịch vụ liên kết
          </div>
          <a
            href="http://localhost:9080/admin/master/console/#/jhipster"
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-between px-3 py-2 text-[12px] font-medium text-[#14171A] hover:bg-[#EAECE6] rounded-[4px] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Shield className="w-3.5 h-3.5 text-[#5A6168]" />
              <span>Keycloak Console</span>
            </div>
            <span className="adm-font-mono text-xs text-[#5A6168]">↗</span>
          </a>
          <a
            href="http://localhost:8080"
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-between px-3 py-2 text-[12px] font-medium text-[#14171A] hover:bg-[#EAECE6] rounded-[4px] transition-colors cursor-pointer mt-0.5"
          >
            <div className="flex items-center gap-2.5">
              <Server className="w-3.5 h-3.5 text-[#5A6168]" />
              <span>Gateway Route UI</span>
            </div>
            <span className="adm-font-mono text-xs text-[#5A6168]">↗</span>
          </a>
        </div>
      </nav>
    </aside>
  );
}
