'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Optimistic card queue: answering moves to the next card at once; if saving fails the card returns to the
 * front so nothing is lost. Answers already saved live on the server, so a reload resumes where you left off.
 */
export function useCardQueue<T>(items: T[] | null) {
  const [queue, setQueue] = useState<T[]>(items ?? []);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setQueue(items ?? []), [items]);

  const advance = useCallback(
    (send: () => Promise<unknown>, options?: { requeue?: boolean }) => {
      const card = queue[0];
      if (card === undefined) return;
      setError(null);
      // requeue puts the card at the end of this session instead of dropping it.
      setQueue((q) => (options?.requeue ? [...q.slice(1), card] : q.slice(1)));
      send().catch(() => {
        setQueue((q) => [card, ...(options?.requeue ? q.filter((c) => c !== card) : q)]);
        setError('Chưa lưu được thẻ vừa rồi. Kiểm tra kết nối rồi thử lại.');
      });
    },
    [queue],
  );

  return { current: queue[0] as T | undefined, remaining: queue.length, error, advance };
}

/** Single-key shortcuts, ignored while typing in a field. */
export function useHotkeys(handlers: Record<string, () => void>, enabled = true) {
  const ref = useRef(handlers);
  ref.current = handlers;

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable="true"]');
      if (e.ctrlKey || e.metaKey || e.altKey || typing) return;
      const handler = ref.current[e.code === 'Space' ? 'Space' : e.key];
      if (handler) {
        e.preventDefault();
        handler();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}
