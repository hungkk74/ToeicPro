'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import OwlMascot from './OwlMascot';
import OwlResultBubble, { type BubblePlacement } from './OwlResultBubble';
import { useLatestResult, type ExamMetaMap } from '@/hooks/useLatestResult';

interface OwlLatestResultProps {
  examMeta: ExamMetaMap;
  owlSize?: number | string;
}

/** Ear tips sit ~10% down the owl artwork (y 26 of 260); the bubble is anchored there, not at the empty top edge. */
const EAR_TIP_RATIO = 0.1;

export default function OwlLatestResult({ examMeta, owlSize }: OwlLatestResultProps) {
  const latest = useLatestResult(examMeta);
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<BubblePlacement>('top');
  const rootRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const lastPointerType = useRef<string | null>(null);
  const restoringFocus = useRef(false);
  const bubbleId = useId();

  // Above the owl's head when it fits under the sticky header; otherwise (low viewport, stacked mobile layout) below.
  // Runs before paint, so the bubble never shows in the wrong spot.
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const popover = popoverRef.current;
    if (!open || !anchor || !popover) return;
    if (window.matchMedia('(max-width: 639px)').matches) {
      setPlacement('bottom');
      return;
    }
    const headerBottom = Math.max(0, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0);
    const owlBox = anchor.getBoundingClientRect();
    const spaceAbove = owlBox.top + owlBox.height * EAR_TIP_RATIO - headerBottom;
    setPlacement(spaceAbove >= popover.offsetHeight ? 'top' : 'bottom');
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      if (rootRef.current?.contains(document.activeElement)) {
        restoringFocus.current = true;
        buttonRef.current?.focus();
      }
    };
    const onPointerDownOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDownOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDownOutside);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="flex w-full shrink-0 sm:w-[clamp(11rem,22vw,17.5rem)] sm:items-end"
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setOpen(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      {/* The anchor is exactly the owl's height and the column's width: the bubble is positioned against it. */}
      <div ref={anchorRef} className="relative flex w-full justify-center">
        <button
          ref={buttonRef}
          type="button"
          aria-label="Xem kết quả bài thi gần nhất"
          aria-expanded={open}
          aria-controls={open ? bubbleId : undefined}
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') setOpen(true);
          }}
          onPointerDown={(event) => {
            lastPointerType.current = event.pointerType;
          }}
          onFocus={(event) => {
            if (restoringFocus.current) {
              restoringFocus.current = false;
              return;
            }
            if (event.currentTarget.matches(':focus-visible')) setOpen(true);
          }}
          onClick={() => {
            // Hover already opened it for mouse users; touch and keyboard toggle.
            if (lastPointerType.current === 'mouse') setOpen(true);
            else setOpen((wasOpen) => !wasOpen);
            lastPointerType.current = null;
          }}
          className="block rounded-3xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4"
        >
          <OwlMascot size={owlSize} active={open} />
        </button>

        {open && (
          // Spans the owl column only; the padding is the 8–12px gap to the owl and lets the pointer cross without closing it.
          <div
            ref={popoverRef}
            className={`absolute inset-x-0 z-20 ${placement === 'top' ? 'bottom-[90%] pb-3' : 'top-full pt-3'}`}
          >
            <OwlResultBubble id={bubbleId} state={latest} placement={placement} className="sm:mx-auto sm:max-w-[20rem]" />
          </div>
        )}
      </div>
    </div>
  );
}
