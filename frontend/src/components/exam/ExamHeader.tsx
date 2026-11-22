'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Timer } from 'lucide-react';
import UserAccountMenu from '@/components/account/UserAccountMenu';

interface ExamHeaderProps {
  examTitle?: string;
  timeRemaining: number;
  formatTime: (sec: number) => string;
  isSubmitting: boolean;
  onSubmit: () => void;
  onExit: () => void;
  onResetExam?: () => void;
  answeredCount: number;
  totalQuestions: number;
  isReviewMode?: boolean;
  onOpenScoreModal?: () => void;
  reviewScore?: number;
}

const GHOST =
  'inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';
const OUTLINE =
  'inline-flex h-9 items-center rounded-lg border border-slate-200 px-3.5 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';
const PRIMARY =
  'inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-container disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2';

export default function ExamHeader({
  examTitle,
  timeRemaining,
  formatTime,
  isSubmitting,
  onSubmit,
  onExit,
  onResetExam,
  answeredCount,
  totalQuestions,
  isReviewMode = false,
  onOpenScoreModal,
  reviewScore,
}: ExamHeaderProps) {
  const isTimeCritical = timeRemaining > 0 && timeRemaining < 300;

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <Image src="/logo.png" alt="" width={24} height={24} className="h-6 w-6 object-contain" priority />
          <span className="text-base font-bold tracking-tight text-slate-900">
            Toeic<span className="text-blue-600">Pro</span>
          </span>
        </Link>

        {examTitle && (
          <>
            <span aria-hidden="true" className="hidden h-5 w-px bg-slate-200 md:block" />
            <p className="hidden min-w-0 truncate text-sm font-medium text-slate-600 md:block">{examTitle}</p>
          </>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          {isReviewMode ? (
            <>
              {reviewScore !== undefined && (
                <p className="mr-1 hidden text-sm text-slate-600 sm:block">
                  <strong className="font-semibold text-slate-900 tabular-nums">{reviewScore}</strong> điểm
                </p>
              )}
              {onResetExam && (
                <button type="button" onClick={onResetExam} className={GHOST}>
                  Thi lại
                </button>
              )}
              <button type="button" onClick={onExit} className={GHOST}>
                Danh sách đề
              </button>
              {onOpenScoreModal && (
                <button type="button" onClick={onOpenScoreModal} className={OUTLINE}>
                  Bảng điểm
                </button>
              )}
            </>
          ) : (
            <>
              <p
                role="timer"
                aria-label="Thời gian còn lại"
                className={`mr-1 inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold tabular-nums ${
                  isTimeCritical ? 'bg-amber-50 text-amber-800' : 'bg-blue-50 text-blue-800'
                }`}
              >
                <Timer aria-hidden="true" className={`h-4 w-4 ${isTimeCritical ? 'text-amber-600' : 'text-blue-600'}`} />
                <span className="font-mono">{formatTime(timeRemaining)}</span>
              </p>
              {onResetExam && (
                <button type="button" onClick={onResetExam} className={`${GHOST} hidden sm:inline-flex`}>
                  Làm lại
                </button>
              )}
              <button type="button" onClick={onExit} className={GHOST}>
                Thoát
              </button>
              <button type="button" disabled={isSubmitting} onClick={onSubmit} className={PRIMARY}>
                {isSubmitting ? 'Đang nộp…' : 'Nộp bài'}
              </button>
            </>
          )}

          <UserAccountMenu compact />
        </div>
      </div>

      <div className="h-1 w-full bg-blue-50">
        <div
          className="h-full bg-primary transition-[width] duration-300"
          style={{ width: `${totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0}%` }}
        />
      </div>
    </header>
  );
}
