'use client';

import { X } from 'lucide-react';
import { ExamAdminItem } from '@/constants/mockAdminExams';

interface AdminExamDetailModalProps {
  exam: ExamAdminItem;
  onClose: () => void;
}

export function AdminExamDetailModal({ exam, onClose }: AdminExamDetailModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#14171A]/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white max-w-lg w-full border-2 border-[#14171A] p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b-2 border-[#14171A] pb-4">
          <div>
            <div className="adm-eyebrow">CẤU TRÚC ĐỀ THI KHẢO THÍ</div>
            <h3 className="adm-font-serif text-[18px] font-bold text-[#14171A] leading-snug">
              {exam.title}
            </h3>
            <p className="adm-font-mono text-xs text-[#5A6168] mt-1">
              {exam.totalQuestions} câu hỏi · {exam.durationMinutes} phút · Định dạng ETS
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#5A6168] hover:text-[#14171A] hover:bg-[#EAECE6] transition-colors cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Breakdown of 7 standard parts */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs adm-font-mono text-[#5A6168]">
            <span>PHẦN THI (PART)</span>
            <span>SỐ LƯỢNG CÂU</span>
          </div>

          <div className="border-t border-[#D5D9D2] divide-y divide-[#D5D9D2]">
            {exam.partsDetail.map((p) => (
              <div
                key={p.part}
                className="flex items-center justify-between py-2.5 text-xs"
              >
                <div>
                  <span className="adm-font-mono font-semibold text-[#14171A] mr-2">
                    Part {p.part}
                  </span>
                  <span className="text-[#3B4248] font-medium">{p.name}</span>
                </div>
                <span className="adm-font-mono text-xs font-semibold text-[#14171A]">
                  {p.questions} câu
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="pt-2 border-t border-[#D5D9D2] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="adm-btn adm-btn-primary"
          >
            Đóng cửa sổ
          </button>
        </div>
      </div>
    </div>
  );
}
