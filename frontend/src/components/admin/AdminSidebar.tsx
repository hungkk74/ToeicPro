'use client';

import { LayoutDashboard, FileText, Users, GraduationCap, Server, ExternalLink } from 'lucide-react';
import { COURSES_ENABLED } from '@/config/features';

export type AdminTab = 'overview' | 'exams' | 'users' | 'courses' | 'services';

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
}

const ALL_NAV_ITEMS: { id: AdminTab; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'exams', label: 'Đề thi', icon: FileText },
  { id: 'users', label: 'Tài khoản', icon: Users },
  { id: 'courses', label: 'Khóa học', icon: GraduationCap },
  { id: 'services', label: 'Hạ tầng dịch vụ', icon: Server },
];

export const NAV_ITEMS = COURSES_ENABLED ? ALL_NAV_ITEMS : ALL_NAV_ITEMS.filter((item) => item.id !== 'courses');

const CONSOLES = [
  { label: 'Keycloak', href: 'http://localhost:9080/admin/master/console/#/jhipster' },
  { label: 'Consul', href: 'http://localhost:8500' },
  { label: 'Kafka UI', href: 'http://localhost:8989' },
  { label: 'Gateway', href: 'http://localhost:8080' },
];

export default function AdminSidebar({ activeTab, onSelectTab }: AdminSidebarProps) {
  return (
    <aside className="bg-white border-b border-slate-200 md:border-b-0 md:border-r md:w-60 shrink-0 md:min-h-[calc(100vh-4rem)]">
      <nav className="p-3 flex gap-1 overflow-x-auto [scrollbar-width:none] md:flex-col md:gap-0.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`shrink-0 md:w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm whitespace-nowrap transition-colors cursor-pointer text-left ${
                isActive ? 'bg-slate-100 text-slate-900 font-medium' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="hidden md:block mx-3 pt-4 border-t border-slate-200">
        <p className="px-3 mb-1 text-xs font-medium text-slate-500">Console ngoài</p>
        {CONSOLES.map(({ label, href }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between px-3 py-2 rounded-md text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <span>{label}</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </a>
        ))}
      </div>
    </aside>
  );
}
