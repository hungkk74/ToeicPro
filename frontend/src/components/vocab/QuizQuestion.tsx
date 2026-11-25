'use client';

import { Volume2 } from 'lucide-react';
import { useEffect } from 'react';
import { speak } from '@/lib/speech';
import type { QuizMode, QuizQuestionDto } from '@/services/vocabApi';
import { useHotkeys } from '@/hooks/useCardQueue';

const LETTERS = ['A', 'B', 'C', 'D'];
const INSTRUCTION: Record<QuizMode, string> = {
  MEANING: 'Chọn nghĩa đúng của từ',
  FILL_BLANK: 'Chọn từ phù hợp điền vào chỗ trống',
  LISTEN: 'Nghe và chọn nghĩa đúng',
};

interface QuizQuestionProps {
  question: QuizQuestionDto;
  mode: QuizMode;
  selected: number | null;
  onSelect: (index: number) => void;
  disabled?: boolean;
}

/** No grading here: the correct option only arrives from the server after submission. */
export default function QuizQuestion({ question, mode, selected, onSelect, disabled }: QuizQuestionProps) {
  useEffect(() => {
    if (mode === 'LISTEN') speak(question.prompt, question.audioUrl);
  }, [mode, question.prompt, question.audioUrl]);

  useHotkeys(Object.fromEntries(question.options.map((_, i) => [String(i + 1), () => !disabled && onSelect(i)])), !disabled);

  return (
    <div>
      <p className="text-sm font-medium text-slate-500">{INSTRUCTION[mode]}</p>
      <div className="mt-3 bg-white rounded-2xl border border-slate-200 shadow-xs px-6 py-10 sm:py-12 min-h-[10rem] flex items-center justify-center text-center">
        {mode === 'LISTEN' ? (
          <button
            type="button"
            onClick={() => speak(question.prompt, question.audioUrl)}
            aria-label="Phát lại âm thanh"
            className="w-16 h-16 rounded-full bg-blue-600 text-white hover:bg-blue-700 flex items-center justify-center"
          >
            <Volume2 className="w-7 h-7" />
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <p className={mode === 'MEANING' ? 'text-3xl sm:text-4xl font-bold text-slate-900' : 'text-lg sm:text-xl text-slate-800 leading-relaxed'}>{question.prompt}</p>
            {mode === 'MEANING' && (
              <button
                type="button"
                onClick={() => speak(question.prompt)}
                aria-label={`Phát âm ${question.prompt}`}
                className="shrink-0 w-11 h-11 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 flex items-center justify-center"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
      </div>

      <div role="radiogroup" aria-label="Các đáp án" className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {question.options.map((option, i) => {
          const active = selected === i;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              onClick={() => onSelect(i)}
              className={`min-h-12 rounded-xl border px-4 py-3 text-left flex items-start gap-3 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                active ? 'border-blue-600 bg-blue-50 text-slate-900' : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className={`shrink-0 w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center ${active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                {LETTERS[i]}
              </span>
              <span>{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
