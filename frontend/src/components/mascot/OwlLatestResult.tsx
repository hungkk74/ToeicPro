'use client';

import { useEffect, useId, useRef, useState } from 'react';
import OwlMascot from './OwlMascot';
import OwlResultBubble from './OwlResultBubble';
import { useLatestResult, type ExamMetaMap } from '@/hooks/useLatestResult';

interface OwlLatestResultProps {
  examMeta: ExamMetaMap;
  owlSize?: number | string;
}

export default function OwlLatestResult({ examMeta, owlSize }: OwlLatestResultProps) {
  const latest = useLatestResult(examMeta);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const lastPointerType = useRef<string | null>(null);
  const restoringFocus = useRef(false);
  const bubbleId = useId();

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
      className="relative shrink-0"
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setOpen(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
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
        // The padding bridges owl and bubble so the pointer can cross without closing it.
        <div className="absolute z-20 top-full left-1/2 -translate-x-1/2 pt-2 sm:top-1/2 sm:left-full sm:translate-x-0 sm:-translate-y-1/2 sm:pt-0 sm:pl-2">
          <OwlResultBubble id={bubbleId} state={latest} />
        </div>
      )}
    </div>
  );
}
