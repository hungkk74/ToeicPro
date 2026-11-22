import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface Notice {
  type: 'success' | 'error';
  text: string;
}

// Neutral surface; only the icon carries the state color so the notice reads as information, not an alarm banner.
export default function AdminNotice({ notice, onDismiss }: { notice: Notice; onDismiss: () => void }) {
  const isSuccess = notice.type === 'success';
  const Icon = isSuccess ? CheckCircle2 : AlertCircle;
  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      className="mt-4 px-4 py-3 rounded-lg border border-slate-200 bg-slate-50 flex items-start gap-2.5 text-sm text-slate-700"
    >
      <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${isSuccess ? 'text-emerald-600' : 'text-rose-600'}`} aria-hidden="true" />
      <span className="flex-1">{notice.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Đóng thông báo"
        className="shrink-0 p-0.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
