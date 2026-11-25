'use client';

import { useEffect, useState } from 'react';

const TICK_MS = 250;

/** Counts down one question; calls onExpire once when time runs out. Remount (key) per question to restart. */
export default function ChallengeTimer({ durationMs, onExpire }: { durationMs: number; onExpire: () => void }) {
  const [left, setLeft] = useState(durationMs);

  useEffect(() => {
    const started = performance.now();
    const timer = setInterval(() => {
      const remaining = Math.max(0, durationMs - (performance.now() - started));
      setLeft(remaining);
      if (remaining === 0) {
        clearInterval(timer);
        onExpire();
      }
    }, TICK_MS);
    return () => clearInterval(timer);
    // onExpire is read once per question; the parent remounts the timer for the next one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durationMs]);

  const seconds = Math.ceil(left / 1000);
  const urgent = seconds <= 3;
  return (
    <div className="flex items-center gap-3" aria-label={`Còn ${seconds} giây`}>
      <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
        <div
          className={`h-full rounded-full ${urgent ? 'bg-rose-500' : 'bg-blue-600'}`}
          style={{ width: `${(left / durationMs) * 100}%`, transition: `width ${TICK_MS}ms linear` }}
        />
      </div>
      <span className={`w-10 text-right font-mono text-sm tabular-nums ${urgent ? 'text-rose-600 font-bold' : 'text-slate-700'}`}>{seconds}s</span>
    </div>
  );
}
