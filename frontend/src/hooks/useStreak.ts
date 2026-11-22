'use client';

import { fetchMyStreak, type StreakDTO } from '@/services/streakService';
import { useUserData, type UserDataState } from './useUserData';

export function useStreak(): UserDataState<StreakDTO> {
  return useUserData(fetchMyStreak);
}
