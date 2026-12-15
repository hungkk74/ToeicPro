import { memo } from 'react';
import Link from 'next/link';
import { Clock, FileText, Lock } from 'lucide-react';
import { ExamItem } from '@/types/examList';

interface ExamCardProps {
  card: ExamItem;
}

const BUTTON_BASE =
  'inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2';
const BUTTON_OUTLINE = `${BUTTON_BASE} bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800`;
const BUTTON_FILLED = `${BUTTON_BASE} bg-primary text-white hover:bg-primary-container`;

function progressPercent(progress?: string): number {
  const [done, total] = (progress ?? '').split('/').map(Number);
  return total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
}

function ExamCard({ card }: ExamCardProps) {
  const maxScore = card.category === 'reading' || card.category === 'listening' ? 495 : 990;
  const score = card.userScore ?? card.latestAttempt?.totalScore;

  return (
    <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300">
      <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
        <span className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 rounded-md bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">{card.tag1}</span>
          <span className="truncate">{card.tag2}</span>
          {card.vipOnly && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">
              <Lock aria-hidden="true" className="h-3 w-3" />
              VIP
            </span>
          )}
        </span>
        {card.status === 'completed' && <span className="shrink-0 font-semibold text-emerald-700">Đã làm</span>}
        {card.status === 'in_progress' && <span className="shrink-0 font-semibold text-amber-700">Đang làm</span>}
      </div>

      <h3 title={card.title} className="mt-2.5 line-clamp-2 text-[17px] font-semibold leading-snug text-slate-900">
        {card.title}
      </h3>

      <div className="mt-3 flex items-center gap-4 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <Clock aria-hidden="true" className="h-4 w-4 text-slate-400" />
          {card.durationMinutes} phút
        </span>
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <FileText aria-hidden="true" className="h-4 w-4 text-slate-400" />
          {card.totalQuestions} câu
        </span>
      </div>

      {card.status === 'in_progress' && (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-slate-500">
            <span>Đã làm</span>
            <span className="tabular-nums">{card.userProgress} câu</span>
          </div>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-amber-500" style={{ width: `${progressPercent(card.userProgress)}%` }} />
          </div>
        </div>
      )}

      {card.status === 'completed' && score !== undefined && (
        <p className="mt-4 text-sm text-slate-600">
          Điểm gần nhất <strong className="font-semibold text-slate-900 tabular-nums">{score}</strong>
          <span className="tabular-nums">/{maxScore}</span>
        </p>
      )}

      <div className="mt-auto flex gap-2 pt-5">
        {card.status === 'untaken' && (
          <Link href={`/exam/${card.id}`} className={`${BUTTON_OUTLINE} flex-1`}>
            Bắt đầu làm bài
          </Link>
        )}
        {card.status === 'in_progress' && (
          <Link href={`/exam/${card.id}`} className={`${BUTTON_FILLED} flex-1`}>
            Tiếp tục làm bài
          </Link>
        )}
        {card.status === 'completed' && (
          <>
            <Link href={`/exam/${card.id}`} className={`${BUTTON_OUTLINE} flex-1`}>
              Thi lại
            </Link>
            {card.latestAttempt?.attemptId && (
              <Link href={`/exam/${card.id}?review=${card.latestAttempt.attemptId}`} className={`${BUTTON_OUTLINE} flex-1`}>
                Xem lại bài
              </Link>
            )}
          </>
        )}
      </div>
    </article>
  );
}

export default memo(ExamCard);
