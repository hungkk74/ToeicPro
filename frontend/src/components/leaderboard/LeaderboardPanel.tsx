'use client';

import { useState } from 'react';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import type { LeaderboardEntryDTO, LeaderboardMetric } from '@/services/leaderboardService';
import { COURSES_ENABLED } from '@/config/features';

const METRICS: { key: LeaderboardMetric; label: string; caption: string; unit: string }[] = [
  { key: 'EXAM_SCORE', label: 'Điểm thi', caption: 'Điểm Full Test cao nhất', unit: 'điểm' },
  { key: 'COURSES_COMPLETED', label: 'Khóa học', caption: 'Số khóa học đã hoàn thành', unit: 'khóa' },
];
const VISIBLE_METRICS = COURSES_ENABLED ? METRICS : METRICS.filter((m) => m.key !== 'COURSES_COMPLETED');
const ROW_COUNT = 5;

function initials(displayName: string): string {
  return displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

export default function LeaderboardPanel() {
  const [metric, setMetric] = useState<LeaderboardMetric>('EXAM_SCORE');
  const board = useLeaderboard(metric);
  const { caption, unit } = METRICS.find((m) => m.key === metric) ?? METRICS[0];
  // Ignore a response that still belongs to the previously selected metric.
  const data = board.status === 'ready' && board.data.metric === metric ? board.data : null;
  const currentUserId = data?.currentUser?.userId;
  const showCurrentUserRow =
    !!data?.currentUser && !data.entries.slice(0, ROW_COUNT).some((entry) => entry.userId === currentUserId);
  // The "you" row replaces the last podium row so the panel keeps the same height as the streak slide.
  const visibleEntries = data?.entries.slice(0, showCurrentUserRow ? ROW_COUNT - 1 : ROW_COUNT) ?? [];

  return (
    <section aria-labelledby="leaderboard-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="leaderboard-heading" className="text-base font-semibold text-slate-900">
          Bảng xếp hạng
        </h2>
        <span className="text-sm text-slate-500">Toàn thời gian</span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-0.5 rounded-lg bg-slate-100 p-0.5">
        {VISIBLE_METRICS.map((m) => {
          const selected = m.key === metric;
          return (
            <button
              key={m.key}
              type="button"
              aria-pressed={selected}
              onClick={() => setMetric(m.key)}
              className={`rounded-md py-1.5 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                selected ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 text-xs text-slate-500">{caption}</p>

      {board.status === 'error' && <p className="mt-4 text-sm text-slate-500">Chưa tải được bảng xếp hạng.</p>}
      {board.status !== 'error' && !data && <LeaderboardSkeleton />}
      {data && data.entries.length === 0 && (
        <p className="mt-4 text-sm text-slate-500">Chưa có ai trên bảng xếp hạng.</p>
      )}
      {data && data.entries.length > 0 && (
        <>
          <ol className="mt-1 divide-y divide-slate-100">
            {visibleEntries.map((entry) => (
              <LeaderboardRow key={entry.userId} entry={entry} unit={unit} highlighted={entry.userId === currentUserId} />
            ))}
          </ol>
          {data.currentUser && showCurrentUserRow && (
            <div className="border-t border-dashed border-slate-200">
              <LeaderboardRow entry={data.currentUser} unit={unit} highlighted as="div" />
            </div>
          )}
        </>
      )}
    </section>
  );
}

function LeaderboardRow({
  entry,
  unit,
  highlighted,
  as: Tag = 'li',
}: {
  entry: LeaderboardEntryDTO;
  unit: string;
  highlighted: boolean;
  as?: 'li' | 'div';
}) {
  return (
    <Tag className={`flex items-center gap-3 py-1 ${highlighted ? '-mx-2 rounded-lg bg-blue-50 px-2' : ''}`}>
      <span
        className={`w-8 shrink-0 text-center text-sm tabular-nums ${
          entry.rank === 1 ? 'font-bold text-primary' : entry.rank <= 3 ? 'font-bold text-slate-900' : 'text-slate-500'
        }`}
      >
        {entry.rank}
      </span>
      <span
        aria-hidden="true"
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-blue-800 ${
          highlighted ? 'bg-white' : 'bg-blue-50'
        }`}
      >
        {initials(entry.displayName)}
      </span>
      <span className={`min-w-0 flex-1 truncate text-base ${highlighted ? 'font-semibold text-blue-800' : 'text-slate-800'}`}>
        {entry.displayName}
      </span>
      <span className="shrink-0 text-base font-semibold text-slate-900 tabular-nums">
        {entry.value}
        <span className="ml-1 text-xs font-normal text-slate-500">{unit}</span>
      </span>
    </Tag>
  );
}

function LeaderboardSkeleton() {
  return (
    <div className="mt-2 space-y-3" aria-busy="true" aria-label="Đang tải bảng xếp hạng">
      {Array.from({ length: ROW_COUNT }, (_, i) => (
        <div key={i} className="h-8 rounded bg-slate-100 animate-pulse motion-reduce:animate-none" />
      ))}
    </div>
  );
}
