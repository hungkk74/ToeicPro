'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import StreakPanel from '@/components/streak/StreakPanel';

const LeaderboardPanel = dynamic(() => import('@/components/leaderboard/LeaderboardPanel'), { loading: () => null });
// Hovering or focusing the carousel is the signal that the next slide may be opened: fetch its chunk ahead of the click.
const preloadLeaderboard = () => void import('@/components/leaderboard/LeaderboardPanel');

const SLIDES = [
  { key: 'streak', label: 'Chuỗi học tập' },
  { key: 'leaderboard', label: 'Bảng xếp hạng' },
] as const;

const NAV_BUTTON =
  'absolute top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm cursor-pointer transition-opacity duration-150 hover:border-slate-300 hover:text-slate-900 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';

export default function AchievementCarousel({ className = '' }: { className?: string }) {
  const [active, setActive] = useState(0);
  // Slides mount on first visit (no leaderboard request until it is opened) and stay mounted to keep their state.
  const [visited, setVisited] = useState<ReadonlySet<number>>(() => new Set([0]));

  const goTo = (index: number) => {
    const next = (index + SLIDES.length) % SLIDES.length;
    setActive(next);
    setVisited((prev) => (prev.has(next) ? prev : new Set(prev).add(next)));
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Thành tích học tập"
      className={`group relative ${className}`}
      onPointerEnter={preloadLeaderboard}
      onFocus={preloadLeaderboard}
    >
      <p className="sr-only" aria-live="polite">
        {SLIDES[active].label}
      </p>

      {/* Slides share one grid cell, so the panel keeps the height of the tallest one instead of jumping. */}
      <div className="grid">
        {SLIDES.map(
          (slide, index) =>
            visited.has(index) && (
              <div
                key={slide.key}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} / ${SLIDES.length}: ${slide.label}`}
                data-inactive={index === active ? undefined : ''}
                className={`achievement-slide [grid-area:1/1] ${index === active ? 'achievement-slide-in' : 'invisible'}`}
              >
                {slide.key === 'streak' ? <StreakPanel /> : <LeaderboardPanel />}
              </div>
            ),
        )}
      </div>

      {/* Centered on the card border (card padding 24px / 32px + half the 36px button) so they never cover the panel. */}
      <button
        type="button"
        onClick={() => goTo(active - 1)}
        aria-label="Mục trước"
        className={`${NAV_BUTTON} -left-[42px] sm:-left-5`}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => goTo(active + 1)}
        aria-label="Mục tiếp theo"
        className={`${NAV_BUTTON} -right-[42px] sm:-right-[50px]`}
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      <div className="mt-3 flex justify-center">
        {SLIDES.map((slide, index) => (
          <button
            key={slide.key}
            type="button"
            onClick={() => goTo(index)}
            aria-label={slide.label}
            aria-current={index === active}
            className="cursor-pointer rounded-full p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span
              className={`block h-1.5 rounded-full transition-all ${index === active ? 'w-5 bg-primary' : 'w-1.5 bg-slate-300'}`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
