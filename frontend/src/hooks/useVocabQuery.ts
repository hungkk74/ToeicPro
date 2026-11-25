'use client';

import { useCallback, useEffect, useState } from 'react';

export type QueryState<T> = { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error'; error: unknown };

/**
 * Loads on mount, again after login/logout, and on demand via `reload` (for "Thử lại").
 * `load` must keep the same reference between renders (module function or useCallback).
 */
export function useVocabQuery<T>(load: () => Promise<T>) {
  const [state, setState] = useState<QueryState<T>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    load().then(
      (data) => active && setState({ status: 'ready', data }),
      (error) => active && setState({ status: 'error', error }),
    );
    window.addEventListener('auth-state-changed', reload);
    return () => {
      active = false;
      window.removeEventListener('auth-state-changed', reload);
    };
  }, [load, attempt, reload]);

  return { state, reload };
}
