import { buildMockLeaderboard } from '@/constants/mockLeaderboard';

export type LeaderboardMetric = 'EXAM_SCORE' | 'COURSES_COMPLETED';

export interface LeaderboardEntryDTO {
  rank: number;
  userId: string;
  /** Tên hiển thị công khai do backend rút gọn, ví dụ "Minh Anh H.". */
  displayName: string;
  /** EXAM_SCORE: điểm Full Test cao nhất (thang 990). COURSES_COMPLETED: số khoá đã học xong. */
  value: number;
}

export interface LeaderboardDTO {
  metric: LeaderboardMetric;
  entries: LeaderboardEntryDTO[];
  /** Hạng của tài khoản đang đăng nhập; null với khách. */
  currentUser: LeaderboardEntryDTO | null;
}

/** Bảng xếp hạng toàn thời gian. Đang trả dữ liệu giả vì backend chưa có GET /api/leaderboard. */
export async function fetchLeaderboard(metric: LeaderboardMetric): Promise<LeaderboardDTO> {
  return buildMockLeaderboard(metric);
}
