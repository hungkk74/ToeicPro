'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { ExamDTO } from '@/types/backend';

interface AdminExamDetailModalProps {
  exam: ExamDTO;
  onClose: () => void;
}

export function AdminExamDetailModal({ exam, onClose }: AdminExamDetailModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const parts = [...(exam.parts ?? [])].sort((a, b) => a.partNumber - b.partNumber);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="exam-structure-title"
        className="bg-white max-w-lg w-full rounded-xl border border-slate-200 shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h3 id="exam-structure-title" className="text-lg font-bold text-slate-900 leading-snug">
              {exam.title}
            </h3>
            <p className="mt-1 text-sm text-slate-500 tabular-nums">
              {exam.totalQuestions} câu · {exam.durationMinutes} phút
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {parts.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Danh sách không kèm cấu trúc Part. Mở “Thi thử” để xem đầy đủ nội dung đề.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {parts.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                <span>
                  <span className="font-semibold text-slate-900 mr-2">Part {p.partNumber}</span>
                  <span className="text-slate-600">{p.name}</span>
                </span>
                <span className="font-medium text-slate-900 tabular-nums">{p.totalQuestions} câu</span>
              </li>
            ))}
          </ul>
        )}

        <div className="pt-4 border-t border-slate-200 flex justify-end">
          <button type="button" onClick={onClose} className="adm-btn">
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
