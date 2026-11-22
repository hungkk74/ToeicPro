'use client';

import { useCallback } from 'react';
import { fetchLeaderboard, type LeaderboardDTO, type LeaderboardMetric } from '@/services/leaderboardService';
import { useUserData, type UserDataState } from './useUserData';

export function useLeaderboard(metric: LeaderboardMetric): UserDataState<LeaderboardDTO> {
  const load = useCallback(() => fetchLeaderboard(metric), [metric]);
  return useUserData(load);
}
