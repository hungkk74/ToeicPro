export type StreakLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface StreakLevelConfig {
  level: StreakLevel;
  /** Số ngày liên tiếp tối thiểu để đạt cấp này. */
  minDays: number;
  title: string;
}

/** Ngưỡng cấp streak, xếp tăng dần theo `level`. */
export const STREAK_LEVELS: readonly StreakLevelConfig[] = [
  { level: 0, minDays: 0, title: 'Chưa thắp' },
  { level: 1, minDays: 1, title: 'Beginner' },
  { level: 2, minDays: 3, title: 'Elementary' },
  { level: 3, minDays: 7, title: 'Intermediate' },
  { level: 4, minDays: 14, title: 'Upper-Intermediate' },
  { level: 5, minDays: 30, title: 'Advanced' },
  { level: 6, minDays: 60, title: 'Expert' },
  { level: 7, minDays: 100, title: 'TOEIC Master' },
];

export function getStreakLevel(days: number): StreakLevelConfig {
  for (let i = STREAK_LEVELS.length - 1; i > 0; i--) {
    if (days >= STREAK_LEVELS[i].minDays) return STREAK_LEVELS[i];
  }
  return STREAK_LEVELS[0];
}

export function getNextStreakLevel(level: StreakLevel): StreakLevelConfig | null {
  return STREAK_LEVELS[level + 1] ?? null;
}
