'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import OwlMascot from '@/components/mascot/OwlMascot';
import { numberVi } from './VocabUi';

const EVENT = 'vocab-xp';
const VISIBLE_MS = 2500;

/** Fire from anywhere in the vocab section; the toast mounted in the vocab layout picks it up. */
export function notifyXp(amount: number, message?: string) {
  if (amount <= 0 && !message) return;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { amount, message } }));
}

export default function XpToast() {
  const [toast, setToast] = useState<{ amount: number; message?: string; key: number } | null>(null);

  useEffect(() => {
    const onXp = (e: Event) => {
      const { amount, message } = (e as CustomEvent<{ amount: number; message?: string }>).detail;
      setToast((prev) => ({ amount: amount + (prev && prev.message === message ? prev.amount : 0), message, key: Date.now() }));
    };
    window.addEventListener(EVENT, onXp);
    return () => window.removeEventListener(EVENT, onXp);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex items-center gap-3 bg-white border border-slate-200 rounded-xl shadow-lg pl-2 pr-2 py-2 max-w-[calc(100vw-2rem)]"
    >
      <OwlMascot size={40} active />
      <div className="text-sm">
        {toast.amount > 0 && <div className="font-bold text-blue-600 tabular-nums">+{numberVi.format(toast.amount)} XP</div>}
        {toast.message && <div className="text-slate-700">{toast.message}</div>}
      </div>
      <button
        type="button"
        onClick={() => setToast(null)}
        aria-label="Đóng thông báo"
        className="w-11 h-11 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
