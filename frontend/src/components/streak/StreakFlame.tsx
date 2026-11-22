'use client';

import { useEffect, useRef } from 'react';
import flameLevel0 from '@/assets/mascot/flame-level-0.svg?raw';
import flameLevel1 from '@/assets/mascot/flame-level-1.svg?raw';
import flameLevel2 from '@/assets/mascot/flame-level-2.svg?raw';
import flameLevel3 from '@/assets/mascot/flame-level-3.svg?raw';
import flameLevel4 from '@/assets/mascot/flame-level-4.svg?raw';
import flameLevel5 from '@/assets/mascot/flame-level-5.svg?raw';
import flameLevel6 from '@/assets/mascot/flame-level-6.svg?raw';
import flameLevel7 from '@/assets/mascot/flame-level-7.svg?raw';
import type { StreakLevel } from '@/constants/streakLevels';
import { useOnScreen } from '@/hooks/useOnScreen';

const FLAME_MARKUP: readonly string[] = [
  flameLevel0,
  flameLevel1,
  flameLevel2,
  flameLevel3,
  flameLevel4,
  flameLevel5,
  flameLevel6,
  flameLevel7,
];
// Stable objects: React compares dangerouslySetInnerHTML by reference, and a fresh object per render would
// rebuild the SVG on every re-render, leaving the ticker posing detached nodes.
const FLAME_HTML = FLAME_MARKUP.map((markup) => ({ __html: markup }));
// Higher levels export a wider canvas (glow, halo, sparks); sizing by native width keeps the flame body constant.
const FLAME_NATIVE_WIDTH = FLAME_MARKUP.map((markup) => Number(/width="(\d+)"/.exec(markup)?.[1] ?? 120));

/*
 * The flame is posed by a ~9 fps ticker instead of CSS keyframes. Keyframe animations on SVG children make the
 * browser recalculate style every frame (even with steps()) and repaint through the glow filter; a ticker costs one
 * style pass and one repaint per pose and nothing in between.
 */
const FRAME_MS = 110;
/** Flicker amplitude per level, as a fraction of the layer size; level 0 is unlit. */
const FLICKER_AMPLITUDE = [0, 0.05, 0.06, 0.07, 0.08, 0.09, 0.1, 0.11];
/** Poses as multiples of the amplitude: [scaleX, scaleY, skewX degrees]. */
const POSES: readonly (readonly [number, number, number])[] = [
  [0, 0, 0],
  [-0.4, 1, -35],
  [0.2, -0.5, 20],
  [-0.2, 0.7, 30],
  [0.1, -0.3, -15],
];
/** Pose order per layer; different lengths (≈0.9s / 1.1s / 1.4s cycles) keep the layers out of phase. */
const LAYER_SEQUENCES: readonly [string, readonly number[]][] = [
  ['flame-outer', [0, 1, 2, 3, 4, 3, 2, 1]],
  ['flame-mid', [0, 3, 1, 4, 2, 1, 3, 0, 2, 4]],
  ['flame-core', [0, 2, 4, 1, 3, 0, 4, 2, 1, 3, 4, 0, 2]],
];
/** Sparks (levels 5–7) and smoke (level 0) rise and fade; per-particle offsets stagger them. */
const RISERS: readonly { selector: string; cycleMs: number; offsetsMs: readonly number[] }[] = [
  { selector: '#sparks > path', cycleMs: 1800, offsetsMs: [0, 600, 1200, 300, 900] },
  { selector: '#smoke > path', cycleMs: 2600, offsetsMs: [0, 1300] },
];
const HALO_CYCLE_MS = 2800;

interface StreakFlameProps {
  level: StreakLevel;
  /** Hệ số phóng so với kích thước gốc trong Figma (1 = thân lửa 120×170 px). */
  scale?: number;
  /** Chưa luyện hôm nay nhưng streak còn: giảm độ đậm. */
  dimmed?: boolean;
  /** Bùng lên một lần khi chuyển sang true (vừa lên cấp). */
  flare?: boolean;
  className?: string;
}

export default function StreakFlame({ level, scale = 1, dimmed = false, flare = false, className = '' }: StreakFlameProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const onScreen = useOnScreen(rootRef);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !onScreen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const amplitude = FLICKER_AMPLITUDE[level];
    const layers = LAYER_SEQUENCES.flatMap(([id, sequence]) => {
      const element = root.querySelector<SVGElement>(`#${id}`);
      return element && amplitude > 0 ? [{ element, sequence }] : [];
    });
    const particles = RISERS.flatMap(({ selector, cycleMs, offsetsMs }) =>
      Array.from(root.querySelectorAll<SVGElement>(selector), (element, i) => ({
        element,
        cycleMs,
        offsetMs: offsetsMs[i % offsetsMs.length],
      })),
    );
    const halo = root.querySelector<SVGElement>('#halo');

    let frame = 0;
    const tick = () => {
      // Still "on screen" for IntersectionObserver while its carousel slide is visibility:hidden.
      if (root.checkVisibility && !root.checkVisibility({ checkVisibilityCSS: true })) return;
      frame += 1;
      const elapsed = frame * FRAME_MS;
      for (const { element, sequence } of layers) {
        const [sx, sy, skew] = POSES[sequence[frame % sequence.length]];
        element.style.scale = `${1 + sx * amplitude} ${1 + sy * amplitude}`;
        element.style.transform = `skewX(${skew * amplitude}deg)`;
      }
      for (const { element, cycleMs, offsetMs } of particles) {
        const phase = ((elapsed + offsetMs) % cycleMs) / cycleMs;
        element.style.translate = `0 ${6 - 28 * phase}px`;
        element.style.opacity = String(phase < 0.3 ? phase / 0.3 : (1 - phase) / 0.7);
      }
      if (halo) {
        halo.style.opacity = String(0.675 + 0.325 * Math.cos((2 * Math.PI * elapsed) / HALO_CYCLE_MS));
      }
    };

    const timer = window.setInterval(tick, FRAME_MS);
    return () => window.clearInterval(timer);
  }, [onScreen, level]);

  return (
    <span
      ref={rootRef}
      aria-hidden="true"
      className={`streak-flame ${className}`}
      style={{ width: FLAME_NATIVE_WIDTH[level] * scale }}
      data-dimmed={dimmed ? '' : undefined}
      data-flare={flare ? '' : undefined}
      dangerouslySetInnerHTML={FLAME_HTML[level]}
    />
  );
}
