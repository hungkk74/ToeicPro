'use client';

import { useEffect, useState } from 'react';

export type UserDataState<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error' };

const RELOAD_EVENTS = ['auth-state-changed', 'exam-history-updated'] as const;

/**
 * Tải dữ liệu theo tài khoản hiện tại, tải lại khi đăng nhập/đăng xuất hoặc vừa nộp bài.
 * `load` phải giữ nguyên tham chiếu giữa các lần render (hàm cấp module hoặc useCallback), nếu không effect sẽ chạy lại mỗi lần render.
 */
export function useUserData<T>(load: () => Promise<T>): UserDataState<T> {
  const [state, setState] = useState<UserDataState<T>>({ status: 'loading' });

  useEffect(() => {
    let disposed = false;
    let latestRun = 0;

    const run = () => {
      const runId = ++latestRun;
      load().then(
        (data) => {
          if (!disposed && runId === latestRun) setState({ status: 'ready', data });
        },
        () => {
          if (!disposed && runId === latestRun) setState({ status: 'error' });
        },
      );
    };

    run();
    RELOAD_EVENTS.forEach((name) => window.addEventListener(name, run));
    return () => {
      disposed = true;
      RELOAD_EVENTS.forEach((name) => window.removeEventListener(name, run));
    };
  }, [load]);

  return state;
}
