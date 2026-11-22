'use client';

import { useState, useMemo } from 'react';
import { Flag, ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import {
  parseQuestionContent,
  cleanOptionText,
  isToeicPart2,
  isToeicAudioOnlyPart,
  formatOptionDisplay,
} from '@/lib/questionUtils';

export interface QuestionOptionItem {
  key: string;
  text: string;
}

interface QuestionCardProps {
  currentQuestion: number;
  partNumber?: number;
  content?: string;
  passageText?: string;
  imageUrl?: string;
  options?: QuestionOptionItem[];
  isFlagged: boolean;
  onToggleFlag: () => void;
  selectedAnswer?: string;
  onSelectAnswer: (ans: string) => void;
  onPrevQuestion: () => void;
  onNextQuestion: () => void;
  canGoPrev: boolean;
  canGoNext: boolean;
  isReviewMode?: boolean;
  correctOption?: string;
  explanation?: string;
  transcript?: string;
}

const DEFAULT_EMPTY_OPTIONS: QuestionOptionItem[] = [
  { key: 'A', text: '' },
  { key: 'B', text: '' },
  { key: 'C', text: '' },
  { key: 'D', text: '' },
];

const NAV_BUTTON =
  'inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2';

export default function QuestionCard({
  currentQuestion,
  partNumber = 1,
  content,
  passageText,
  imageUrl,
  options = DEFAULT_EMPTY_OPTIONS,
  isFlagged,
  onToggleFlag,
  selectedAnswer,
  onSelectAnswer,
  onPrevQuestion,
  onNextQuestion,
  canGoPrev,
  canGoNext,
  isReviewMode = false,
  correctOption,
  explanation,
  transcript,
}: QuestionCardProps) {
  const [showTranscript, setShowTranscript] = useState(false);
  const [brokenImage, setBrokenImage] = useState<string | null>(null);
  const isPart2 = isToeicPart2(partNumber, currentQuestion);
  const isAudioOnly = isToeicAudioOnlyPart(partNumber, currentQuestion);

  const { cleanContent, extractedOptions } = useMemo(() => parseQuestionContent(content), [content]);

  const displayOptions = useMemo(() => {
    const defaultOptions = isPart2 ? DEFAULT_EMPTY_OPTIONS.slice(0, 3) : DEFAULT_EMPTY_OPTIONS;
    const baseList = options && options.length > 0 ? options : defaultOptions;
    const filteredList = isPart2 ? baseList.filter((o) => o.key !== 'D') : baseList;

    return filteredList.map((opt) => {
      const cleanedOpt = cleanOptionText(opt.text);
      const cleanedExtracted = extractedOptions
        ? cleanOptionText(extractedOptions[opt.key as 'A' | 'B' | 'C' | 'D'])
        : '';
      return { key: opt.key, text: cleanedOpt || cleanedExtracted || '' };
    });
  }, [options, extractedOptions, isPart2]);

  return (
    <article aria-labelledby="question-heading" className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <h2 id="question-heading" className="flex items-center gap-2.5 text-lg font-bold text-slate-900">
          Câu
          <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-primary px-2 text-base text-white tabular-nums">
            {currentQuestion}
          </span>
        </h2>
        {!isReviewMode && (
          <button
            type="button"
            onClick={onToggleFlag}
            aria-pressed={isFlagged}
            title="Phím tắt: F"
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isFlagged ? 'bg-amber-50 text-amber-800' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Flag aria-hidden="true" className={`h-4 w-4 ${isFlagged ? 'fill-amber-500 text-amber-600' : 'text-slate-400'}`} />
            {isFlagged ? 'Đã đặt cờ' : 'Đặt cờ'}
          </button>
        )}
      </div>

      {passageText && (
        <div className="mt-5 max-w-prose whitespace-pre-line rounded-lg border border-slate-200 bg-slate-50 p-4 text-[15px] leading-relaxed text-slate-900 sm:p-5 sm:text-base">
          {passageText}
        </div>
      )}

      {imageUrl && brokenImage !== imageUrl && (
        <div className="mt-5 overflow-hidden rounded-lg border border-slate-200 bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={`Hình ảnh câu ${currentQuestion}`}
            onError={() => setBrokenImage(imageUrl)}
            className="mx-auto max-h-96 w-full object-contain"
          />
        </div>
      )}

      {cleanContent && <p className="mt-5 text-base font-medium leading-relaxed text-slate-900 sm:text-[17px]">{cleanContent}</p>}

      <div className="mt-5 flex flex-col gap-2" role={isReviewMode ? undefined : 'radiogroup'} aria-label="Phương án trả lời">
        {displayOptions.map((opt) => {
          const isSelected = selectedAnswer === opt.key;
          const isCorrectChoice = isReviewMode && correctOption === opt.key;
          const isUserWrongChoice = isReviewMode && isSelected && !isCorrectChoice;
          const optionText = isAudioOnly ? '' : formatOptionDisplay(opt.key, opt.text);

          let rowClass = 'border-slate-200 hover:border-blue-300 hover:bg-blue-50/50';
          let letterClass = 'border border-slate-300 text-slate-600';
          if (isReviewMode) {
            if (isCorrectChoice) {
              rowClass = 'border-emerald-600 bg-emerald-50';
              letterClass = 'bg-emerald-600 text-white';
            } else if (isUserWrongChoice) {
              rowClass = 'border-rose-500 bg-rose-50';
              letterClass = 'bg-rose-600 text-white';
            } else {
              rowClass = 'border-slate-200 text-slate-500';
            }
          } else if (isSelected) {
            rowClass = 'border-primary bg-blue-50';
            letterClass = 'bg-primary text-white';
          }

          return (
            <div
              key={opt.key}
              role={isReviewMode ? undefined : 'radio'}
              aria-checked={isReviewMode ? undefined : isSelected}
              tabIndex={isReviewMode ? undefined : 0}
              onKeyDown={(e) => {
                if (!isReviewMode && (e.key === ' ' || e.key === 'Enter')) {
                  e.preventDefault();
                  onSelectAnswer(opt.key);
                }
              }}
              onClick={() => {
                if (!isReviewMode) onSelectAnswer(opt.key);
              }}
              className={`flex items-center gap-3.5 rounded-lg border px-4 py-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isReviewMode ? 'cursor-default' : 'cursor-pointer'
              } ${rowClass}`}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${letterClass}`}>
                {opt.key}
              </span>
              {optionText && <span className="min-w-0 flex-1 break-words text-[15px] leading-relaxed text-slate-900">{optionText}</span>}
              {isCorrectChoice && (
                <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-emerald-700">
                  <Check aria-hidden="true" className="h-4 w-4" /> Đáp án đúng
                </span>
              )}
              {isUserWrongChoice && (
                <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-rose-700">
                  <X aria-hidden="true" className="h-4 w-4" /> Bạn chọn
                </span>
              )}
            </div>
          );
        })}
      </div>

      {isReviewMode && explanation && (
        <div className="mt-5 rounded-r-lg border-l-[3px] border-primary bg-blue-50 px-4 py-3">
          <p className="text-sm font-semibold text-blue-900">Giải thích</p>
          <p className="mt-1 max-w-prose whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{explanation}</p>
        </div>
      )}

      {isReviewMode && transcript && showTranscript && (
        <div className="mt-4 rounded-r-lg border-l-[3px] border-amber-500 bg-amber-50 px-4 py-3">
          <p className="text-sm font-semibold text-amber-900">Lời thoại</p>
          <p className="mt-1 max-w-prose whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{transcript}</p>
        </div>
      )}

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
        <div>
          {isReviewMode && transcript && (
            <button
              type="button"
              aria-expanded={showTranscript}
              onClick={() => setShowTranscript((prev) => !prev)}
              className={`${NAV_BUTTON} px-3 font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900`}
            >
              {showTranscript ? 'Ẩn lời thoại' : 'Xem lời thoại'}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrevQuestion}
            disabled={!canGoPrev}
            title="Phím tắt: ←"
            className={`${NAV_BUTTON} border border-slate-200 text-slate-700 hover:border-slate-300`}
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Câu trước
          </button>
          <button
            type="button"
            onClick={onNextQuestion}
            disabled={!canGoNext}
            title="Phím tắt: →"
            className={`${NAV_BUTTON} bg-primary text-white hover:bg-primary-container`}
          >
            Câu tiếp
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
