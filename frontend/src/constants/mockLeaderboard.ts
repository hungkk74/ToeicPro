import { getStoredToken } from '@/lib/api-client';
import type { LeaderboardDTO, LeaderboardEntryDTO, LeaderboardMetric } from '@/services/leaderboardService';

const MOCK_ENTRIES: Record<LeaderboardMetric, LeaderboardEntryDTO[]> = {
  EXAM_SCORE: [
    { rank: 1, userId: 'mock-1', displayName: 'Minh Anh H.', value: 975 },
    { rank: 2, userId: 'mock-2', displayName: 'Quốc Bảo T.', value: 960 },
    { rank: 3, userId: 'mock-3', displayName: 'Thu Hà L.', value: 945 },
    { rank: 4, userId: 'mock-4', displayName: 'Gia Huy P.', value: 930 },
    { rank: 5, userId: 'mock-5', displayName: 'Khánh Linh Đ.', value: 915 },
  ],
  COURSES_COMPLETED: [
    { rank: 1, userId: 'mock-3', displayName: 'Thu Hà L.', value: 9 },
    { rank: 2, userId: 'mock-4', displayName: 'Gia Huy P.', value: 8 },
    { rank: 3, userId: 'mock-1', displayName: 'Minh Anh H.', value: 7 },
    { rank: 4, userId: 'mock-6', displayName: 'Bảo Ngọc V.', value: 6 },
    { rank: 5, userId: 'mock-2', displayName: 'Quốc Bảo T.', value: 5 },
  ],
};

const MOCK_CURRENT_USER: Record<LeaderboardMetric, Omit<LeaderboardEntryDTO, 'userId' | 'displayName'>> = {
  EXAM_SCORE: { rank: 128, value: 785 },
  COURSES_COMPLETED: { rank: 42, value: 2 },
};

/** Dữ liệu giả cho bảng xếp hạng, dùng tới khi backend có endpoint thật. */
export function buildMockLeaderboard(metric: LeaderboardMetric): LeaderboardDTO {
  return {
    metric,
    entries: MOCK_ENTRIES[metric],
    currentUser: getStoredToken()
      ? { ...MOCK_CURRENT_USER[metric], userId: 'current-user', displayName: 'Bạn' }
      : null,
  };
}
