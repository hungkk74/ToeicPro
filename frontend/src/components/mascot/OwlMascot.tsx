'use client';

import { useEffect, useRef } from 'react';
import owlMarkup from '@/assets/mascot/OwlMascot.svg?raw';
import { useOnScreen } from '@/hooks/useOnScreen';

type IdleAction = 'wave' | 'twirl' | 'glance' | 'look';
type Blink = 'single' | 'double';

const IDLE_ACTIONS: readonly IdleAction[] = ['wave', 'twirl', 'glance', 'look'];
// Keep in sync with the owl-* animation durations in app/mascot.css.
const ACTION_DURATION_MS: Record<IdleAction, number> = { wave: 1100, twirl: 1100, glance: 1600, look: 1800 };
const BLINK_DURATION_MS: Record<Blink, number> = { single: 220, double: 520 };
const DOUBLE_BLINK_CHANCE = 0.3;
// Stable object: React compares dangerouslySetInnerHTML by reference, so a fresh one per render would rebuild the SVG.
const OWL_HTML = { __html: owlMarkup };

interface OwlMascotProps {
  /** Chiều rộng hiển thị (px hoặc giá trị CSS); chiều cao giữ tỉ lệ 240:260 của SVG gốc. */
  size?: number | string;
  /** Cú nhún một lần mỗi khi chuyển từ false sang true (hover, focus, tap). */
  active?: boolean;
  className?: string;
}

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

export default function OwlMascot({ size = 200, active = false, className = '' }: OwlMascotProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const onScreen = useOnScreen(rootRef);

  // Idle flags are written straight to data-* attributes: CSS reacts to them and React never re-renders.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !onScreen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const flags = root.dataset;
    const timers = new Set<number>();
    const after = (ms: number, run: () => void) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        run();
      }, ms);
      timers.add(id);
    };

    const scheduleBlink = () =>
      after(randomBetween(3000, 7000), () => {
        // "look" already moves the eyes; a blink would replace that animation mid-way.
        if (flags.action !== 'look') {
          const blink: Blink = Math.random() < DOUBLE_BLINK_CHANCE ? 'double' : 'single';
          flags.blink = blink;
          after(BLINK_DURATION_MS[blink], () => delete flags.blink);
        }
        scheduleBlink();
      });

    const scheduleAction = () =>
      after(randomBetween(5000, 10000), () => {
        const next = IDLE_ACTIONS[Math.floor(Math.random() * IDLE_ACTIONS.length)];
        if (next === 'look') delete flags.blink;
        flags.action = next;
        after(ACTION_DURATION_MS[next], () => delete flags.action);
        scheduleAction();
      });

    scheduleBlink();
    scheduleAction();
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      delete flags.blink;
      delete flags.action;
    };
  }, [onScreen]);

  return (
    <span
      ref={rootRef}
      aria-hidden="true"
      className={`owl-mascot ${className}`}
      style={{ width: size }}
      data-paused={onScreen ? undefined : ''}
      data-active={active ? '' : undefined}
      dangerouslySetInnerHTML={OWL_HTML}
    />
  );
}
