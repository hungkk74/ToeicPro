import { buildMockStreak } from '@/constants/mockStreak';

export interface StreakDayDTO {
  /** yyyy-MM-dd theo giờ Asia/Ho_Chi_Minh. */
  date: string;
  practiced: boolean;
}

export interface StreakDTO {
  currentStreak: number;
  longestStreak: number;
  practicedToday: boolean;
  today: string;
  /** 7 ngày gần nhất, cũ → mới; phần tử cuối là hôm nay. */
  last7Days: StreakDayDTO[];
}

/** Streak của tài khoản đang đăng nhập. Đang trả dữ liệu giả vì backend chưa có GET /api/exam-attempts/my-streak. */
export async function fetchMyStreak(): Promise<StreakDTO> {
  return buildMockStreak();
}
