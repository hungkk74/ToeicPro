'use client';

import { useEffect, useMemo, useState } from 'react';
import { getStoredToken } from '@/lib/api-client';
import { requestMyExamHistory, type MyExamHistoryItem } from '@/services/examService';
import { getMaxTotalScore } from '@/components/exam/score-report/scoreReportUtils';
import type { ExamDTO } from '@/types/backend';

export type ExamMetaMap = Record<number, Pick<ExamDTO, 'category' | 'totalQuestions'>>;

export interface LatestResult {
  examLabel: string;
  totalScore: number;
  maxScore: number;
  listeningScore?: number;
  readingScore?: number;
  completedDate: string;
  /** Chênh lệch với lần trước cùng loại đề; null khi chưa có lần trước. */
  scoreDelta: number | null;
  reviewHref: string;
}

export type LatestResultState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; result: LatestResult | null };

const EXAM_CATEGORY_LABELS: Record<string, string> = {
  FULL_TEST: 'Full Test',
  MINI_TEST: 'Mini Test',
  PRACTICE_PART: 'Luyện Part',
  READING: 'Reading',
  LISTENING: 'Listening',
};

type HistoryState = { status: 'loading' } | { status: 'ready'; data: MyExamHistoryItem[] } | { status: 'error' };

// Reload on login/logout and right after a submit.
const RELOAD_EVENTS = ['auth-state-changed', 'exam-history-updated'] as const;

const VN_DATE = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

function loadMyHistory(): Promise<MyExamHistoryItem[]> {
  // Guests have no history: skip the request instead of letting it fail with 401.
  return getStoredToken() ? requestMyExamHistory() : Promise.resolve([]);
}

function toLatestResult(history: MyExamHistoryItem[], examMeta: ExamMetaMap): LatestResult | null {
  const [latest, ...older] = history;
  if (!latest) return null;

  const meta = examMeta[latest.examId];
  const category = meta?.category;
  // Scores from different exam types are not comparable, so the delta only looks at the same category.
  const previous = category ? older.find((attempt) => examMeta[attempt.examId]?.category === category) : undefined;

  return {
    examLabel: (category && EXAM_CATEGORY_LABELS[category]) || latest.examTitle,
    totalScore: latest.totalScore,
    maxScore: meta
      ? getMaxTotalScore(latest.listeningScore != null, latest.readingScore != null, meta.totalQuestions)
      : 990,
    listeningScore: latest.listeningScore,
    readingScore: latest.readingScore,
    completedDate: VN_DATE.format(new Date(latest.completedAt)),
    scoreDelta: previous ? latest.totalScore - previous.totalScore : null,
    reviewHref: `/exam/${latest.examId}?review=${latest.attemptId}`,
  };
}

export function useLatestResult(examMeta: ExamMetaMap): LatestResultState {
  const [history, setHistory] = useState<HistoryState>({ status: 'loading' });

  useEffect(() => {
    let disposed = false;
    let latestRun = 0;
    const run = () => {
      const runId = ++latestRun;
      const settle = (next: HistoryState) => {
        if (!disposed && runId === latestRun) setHistory(next);
      };
      loadMyHistory().then((data) => settle({ status: 'ready', data }), () => settle({ status: 'error' }));
    };
    run();
    RELOAD_EVENTS.forEach((name) => window.addEventListener(name, run));
    return () => {
      disposed = true;
      RELOAD_EVENTS.forEach((name) => window.removeEventListener(name, run));
    };
  }, []);

  return useMemo(
    (): LatestResultState =>
      history.status === 'ready' ? { status: 'ready', result: toLatestResult(history.data, examMeta) } : history,
    [history, examMeta],
  );
}
