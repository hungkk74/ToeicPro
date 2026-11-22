import type { StreakDTO } from '@/services/streakService';

const MOCK_CURRENT_STREAK = 5;
const MOCK_LONGEST_STREAK = 21;
const DAY_MS = 24 * 60 * 60 * 1000;
// en-CA formats as yyyy-MM-dd, the same shape the backend will send for a LocalDate.
const VN_ISO_DATE = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });

/**
 * Dữ liệu giả cho tab Streak, dùng tới khi backend có endpoint thật.
 * Ở môi trường dev: `?streak=45` để xem từng cấp, `?streakToday=0` để xem trạng thái chưa luyện hôm nay.
 */
export function buildMockStreak(): StreakDTO {
  const params = process.env.NODE_ENV === 'production' ? null : new URLSearchParams(window.location.search);
  const override = params?.has('streak') ? Number(params.get('streak')) : NaN;
  const currentStreak = Number.isInteger(override) && override >= 0 ? override : MOCK_CURRENT_STREAK;
  const practicedToday = currentStreak > 0 && params?.get('streakToday') !== '0';

  const newestStreakDay = practicedToday ? 0 : 1;
  const now = Date.now();
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const daysAgo = 6 - i;
    const inStreak = daysAgo >= newestStreakDay && daysAgo < newestStreakDay + currentStreak;
    // One practiced day before the gap that started the current streak, so the calendar is not uniform.
    const earlierPractice = daysAgo === newestStreakDay + currentStreak + 1;
    return { date: VN_ISO_DATE.format(now - daysAgo * DAY_MS), practiced: inStreak || earlierPractice };
  });

  return {
    currentStreak,
    longestStreak: Math.max(MOCK_LONGEST_STREAK, currentStreak),
    practicedToday,
    today: last7Days[6].date,
    last7Days,
  };
}
