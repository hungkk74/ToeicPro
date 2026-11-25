'use client';

import { useEffect, useRef, useState } from 'react';
import { Star, Volume2 } from 'lucide-react';
import { canSpeak, speak } from '@/lib/speech';
import type { VocabWord } from '@/services/vocabApi';

const SWIPE_PX = 60;

interface FlashCardProps {
  word: VocabWord;
  flipped: boolean;
  onFlip: () => void;
  saved?: boolean;
  onToggleSave?: () => void;
  /** Horizontal swipe on touch screens (left = not remembered, right = remembered). */
  onSwipe?: (direction: 'left' | 'right') => void;
}

export default function FlashCard({ word, flipped, onFlip, saved, onToggleSave, onSwipe }: FlashCardProps) {
  const [speechOk, setSpeechOk] = useState(false);
  const startX = useRef<number | null>(null);

  useEffect(() => setSpeechOk(canSpeak() || Boolean(word.audioUrl)), [word.audioUrl]);

  const stop = (e: React.SyntheticEvent) => e.stopPropagation();

  return (
    <div
      className="flip-card select-none"
      onPointerDown={(e) => (startX.current = e.pointerType === 'touch' ? e.clientX : null)}
      onPointerUp={(e) => {
        if (startX.current == null || !onSwipe) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) >= SWIPE_PX) onSwipe(dx > 0 ? 'right' : 'left');
      }}
    >
      <div className={`flip-card-inner min-h-[18rem] ${flipped ? 'is-flipped' : ''}`}>
        <div
          className="flip-card-face h-full min-h-[18rem] bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center justify-center text-center cursor-pointer"
          onClick={onFlip}
          aria-hidden={flipped}
        >
          {word.pos && <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">{word.pos}</span>}
          <p className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900 break-words">{word.word}</p>
          {word.ipa && <p className="mt-2 text-slate-500">{word.ipa}</p>}
          {speechOk && (
            <button
              type="button"
              onClick={(e) => {
                stop(e);
                speak(word.word, word.audioUrl);
              }}
              aria-label={`Phát âm ${word.word}`}
              className="mt-4 w-11 h-11 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 flex items-center justify-center"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          )}
          <p className="mt-6 text-xs text-slate-500">Chạm hoặc nhấn Space để lật thẻ</p>
        </div>

        <div
          className="flip-card-face flip-card-back bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col overflow-y-auto cursor-pointer"
          onClick={onFlip}
          aria-hidden={!flipped}
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-2xl font-bold text-slate-900">{word.meaningVi}</p>
            {onToggleSave && (
              <button
                type="button"
                onClick={(e) => {
                  stop(e);
                  onToggleSave();
                }}
                aria-pressed={saved}
                aria-label={saved ? 'Bỏ khỏi Sổ tay' : 'Lưu vào Sổ tay'}
                className="shrink-0 w-11 h-11 rounded-lg flex items-center justify-center text-amber-500 hover:bg-amber-50"
              >
                <Star className="w-5 h-5" fill={saved ? 'currentColor' : 'none'} />
              </button>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {word.word}
            {word.ipa ? ` · ${word.ipa}` : ''}
          </p>
          {word.exampleEn && (
            <div className="mt-5 border-t border-slate-100 pt-4 text-sm">
              <p className="text-slate-800">{word.exampleEn}</p>
              {word.exampleVi && <p className="mt-1 text-slate-500">{word.exampleVi}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
