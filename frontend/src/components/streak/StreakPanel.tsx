'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import StreakFlame from './StreakFlame';
import { useStreak } from '@/hooks/useStreak';
import { getNextStreakLevel, getStreakLevel, type StreakLevelConfig } from '@/constants/streakLevels';
import type { StreakDTO } from '@/services/streakService';
import { getStoredToken } from '@/lib/api-client';
import { parseUserFromToken } from '@/services/authService';

const WEEKDAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const LEVEL_UP_TOAST_MS = 3500;
const FLAME_SCALE = 0.85;

function weekdayLabel(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  return WEEKDAY_LABELS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

function seenLevelStorageKey(): string {
  const token = getStoredToken();
  const userId = token ? parseUserFromToken(token)?.id : null;
  return `toeic_streak_level_${userId ?? 'guest'}`;
}

/** Trả về cấp vừa đạt (một lần, trong vài giây) khi cấp hiện tại cao hơn cấp đã thấy ở lần trước. */
function useLevelUp(level: StreakLevelConfig | null): StreakLevelConfig | null {
  const [levelUp, setLevelUp] = useState<StreakLevelConfig | null>(null);

  useEffect(() => {
    if (!level) return;
    let seenLevel: number | null;
    try {
      const key = seenLevelStorageKey();
      const stored = localStorage.getItem(key);
      seenLevel = stored === null ? null : Number(stored);
      localStorage.setItem(key, String(level.level));
    } catch {
      return;
    }
    if (seenLevel !== null && level.level > seenLevel) setLevelUp(level);
  }, [level]);

  useEffect(() => {
    if (!levelUp) return;
    const timer = window.setTimeout(() => setLevelUp(null), LEVEL_UP_TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [levelUp]);

  return levelUp;
}

export default function StreakPanel() {
  const streak = useStreak();
  const level = streak.status === 'ready' ? getStreakLevel(streak.data.currentStreak) : null;
  const levelUp = useLevelUp(level);

  return (
    <section aria-labelledby="streak-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="streak-heading" className="text-base font-semibold text-slate-900">
          Chuỗi học tập
        </h2>
        {streak.status === 'ready' && (
          <span className="text-sm text-slate-500">
            Dài nhất <strong className="font-semibold text-slate-700 tabular-nums">{streak.data.longestStreak}</strong> ngày
          </span>
        )}
      </div>

      {streak.status === 'loading' && <StreakSkeleton />}
      {streak.status === 'error' && <p className="mt-6 text-sm text-slate-500">Chưa tải được chuỗi học tập.</p>}
      {streak.status === 'ready' && level && <StreakBody data={streak.data} level={level} flare={levelUp !== null} />}

      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {levelUp && (
          <span className="streak-toast rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg">
            Lên cấp {levelUp.level} · {levelUp.title}
          </span>
        )}
      </div>
    </section>
  );
}

function StreakBody({ data, level, flare }: { data: StreakDTO; level: StreakLevelConfig; flare: boolean }) {
  const next = getNextStreakLevel(level.level);
  const progress = next
    ? Math.round(((data.currentStreak - level.minDays) / (next.minDays - level.minDays)) * 100)
    : 100;
  const atRisk = data.currentStreak > 0 && !data.practicedToday;
  const nudge =
    data.currentStreak === 0
      ? 'Luyện 1 Part hôm nay để thắp lửa!'
      : atRisk
      ? 'Luyện 1 Part hôm nay để giữ streak'
      : null;

  return (
    <>
      <div className="mt-3 flex items-center gap-4">
        <div className="w-28 h-40 shrink-0 flex items-center justify-center">
          <StreakFlame level={level.level} scale={FLAME_SCALE} dimmed={atRisk} flare={flare} />
        </div>
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-6xl font-bold tracking-tight text-slate-900 tabular-nums">{data.currentStreak}</span>
            <span className="text-base text-slate-500 whitespace-nowrap">ngày liên tiếp</span>
          </p>
          <p className="mt-1 text-base font-semibold text-blue-800">
            {level.level > 0 && `Cấp ${level.level} · `}
            <span className="whitespace-nowrap">{level.title}</span>
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div
          role="progressbar"
          aria-label="Tiến độ lên cấp tiếp theo"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="h-2 rounded-full bg-slate-100 overflow-hidden"
        >
          <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-sm text-slate-600">
          {next ? `Còn ${next.minDays - data.currentStreak} ngày nữa lên ${next.title}` : 'Cấp cao nhất'}
        </p>
      </div>

      <ol aria-label="7 ngày gần nhất" className="mt-4 grid grid-cols-7 gap-1 text-center">
        {data.last7Days.map((day) => {
          const isToday = day.date === data.today;
          return (
            <li key={day.date} className="flex flex-col items-center gap-1.5">
              <span className={`text-xs ${isToday ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>
                {weekdayLabel(day.date)}
              </span>
              <span
                aria-hidden="true"
                className={`w-3 h-3 rounded-full ${
                  day.practiced ? 'bg-primary' : isToday ? 'border border-dashed border-primary' : 'bg-slate-200'
                }`}
              />
              <span className="sr-only">
                {day.practiced ? 'đã luyện' : 'chưa luyện'}
                {isToday ? ', hôm nay' : ''}
              </span>
            </li>
          );
        })}
      </ol>

      {nudge && (
        <Link
          href="/de-thi"
          className="mt-4 inline-block text-sm font-medium text-primary hover:text-primary-container hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded"
        >
          {nudge}
        </Link>
      )}
    </>
  );
}

function StreakSkeleton() {
  const block = 'rounded bg-slate-100 animate-pulse motion-reduce:animate-none';
  return (
    <div className="mt-3" aria-busy="true" aria-label="Đang tải chuỗi học tập">
      <div className="flex items-center gap-4">
        <div className={`w-28 h-40 rounded-2xl ${block}`} />
        <div className="flex-1 space-y-2">
          <div className={`h-14 w-24 ${block}`} />
          <div className={`h-3 w-32 ${block}`} />
        </div>
      </div>
      <div className={`mt-4 h-1.5 w-full ${block}`} />
      <div className={`mt-4 h-6 w-full ${block}`} />
    </div>
  );
}
