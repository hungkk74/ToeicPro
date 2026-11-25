'use client';

import { RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import OwlMascot from '@/components/mascot/OwlMascot';

export const numberVi = new Intl.NumberFormat('vi-VN');

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="h-2 w-full rounded-full bg-slate-100 overflow-hidden"
    >
      <div className="h-full rounded-full bg-blue-600 transition-[width] duration-300" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4">
      <div className="text-2xl font-bold text-slate-900 tabular-nums">{value}</div>
      <div className="mt-1 text-sm text-slate-600">{label}</div>
      {hint && <div className="mt-0.5 text-xs text-slate-500">{hint}</div>}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-xl bg-slate-200/70 ${className}`} />;
}

export function LoadingBlock({ label, rows = 3 }: { label: string; rows?: number }) {
  return (
    <div role="status" aria-label={label} className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-20" />
      ))}
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center py-10 px-4">
      <OwlMascot size={96} />
      <h2 className="mt-4 text-lg font-bold text-slate-900">{title}</h2>
      {description && <p className="mt-1 text-sm text-slate-600 max-w-sm">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message = 'Không tải được dữ liệu. Kiểm tra kết nối rồi thử lại.', onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center text-center py-10 px-4">
      <p className="text-sm text-slate-700 max-w-sm">{message}</p>
      <button type="button" onClick={onRetry} className="mt-4 btn-secondary">
        <RotateCcw className="w-4 h-4" aria-hidden="true" />
        Thử lại
      </button>
    </div>
  );
}
