'use client';

import { useState, useEffect } from 'react';
import { LayoutGrid, X } from 'lucide-react';
import ExamDirections from '@/components/exam/ExamDirections';
import QuestionCard from '@/components/exam/QuestionCard';
import QuestionMatrix, { MatrixPartItem } from '@/components/exam/QuestionMatrix';
import { FlattenedQuestion, ReviewMapItem } from '@/types/examTaking';

interface ExamWorkspaceProps {
  currentQData?: FlattenedQuestion;
  currentQuestion: number;
  totalQuestions: number;
  currentOptions?: Array<{ key: string; text: string }>;
  isFlagged: boolean;
  onToggleFlag: () => void;
  selectedAnswer?: string;
  onSelectAnswer: (ans: string) => void;
  onPrevQuestion: () => void;
  onNextQuestion: () => void;
  canGoPrev: boolean;
  canGoNext: boolean;
  isReviewMode: boolean;
  correctOption?: string;
  explanation?: string;
  transcript?: string;
  answeredCount: number;
  flaggedCount: number;
  selectedAnswers: Record<number, string>;
  flaggedQuestions: Record<number, boolean>;
  onSelectQuestion: (num: number) => void;
  matrixParts?: MatrixPartItem[];
  reviewAnswers?: Record<number, ReviewMapItem>;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
}

export function ExamWorkspace({
  currentQData,
  currentQuestion,
  totalQuestions,
  currentOptions,
  isFlagged,
  onToggleFlag,
  selectedAnswer,
  onSelectAnswer,
  onPrevQuestion,
  onNextQuestion,
  canGoPrev,
  canGoNext,
  isReviewMode,
  correctOption,
  explanation,
  transcript,
  answeredCount,
  flaggedCount,
  selectedAnswers,
  flaggedQuestions,
  onSelectQuestion,
  matrixParts,
  reviewAnswers,
  correctCount,
  wrongCount,
  skippedCount,
}: ExamWorkspaceProps) {
  const [isMobileMatrixOpen, setIsMobileMatrixOpen] = useState(false);

  // Keyboard navigation shortcuts for exam taker
  useEffect(() => {
    if (isReviewMode) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore shortcut combinations with Ctrl, Meta (Cmd), Alt
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      // Do not trigger if user is in an input or dialog
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toUpperCase();
      const availableKeys = currentOptions?.map((o) => o.key) || ['A', 'B', 'C', 'D'];

      let targetKey: string | null = null;
      if (['A', 'B', 'C', 'D'].includes(key)) {
        targetKey = key;
      } else if (key === '1') {
        targetKey = 'A';
      } else if (key === '2') {
        targetKey = 'B';
      } else if (key === '3') {
        targetKey = 'C';
      } else if (key === '4') {
        targetKey = 'D';
      }

      if (targetKey && availableKeys.includes(targetKey)) {
        e.preventDefault();
        onSelectAnswer(targetKey);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        if (canGoPrev) onPrevQuestion();
      } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        if (canGoNext) onNextQuestion();
      } else if (key === 'F') {
        e.preventDefault();
        onToggleFlag();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isReviewMode,
    currentOptions,
    onSelectAnswer,
    canGoPrev,
    canGoNext,
    onPrevQuestion,
    onNextQuestion,
    onToggleFlag,
  ]);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex w-full flex-col items-start gap-6 lg:flex-row lg:gap-8">
        <section className="flex w-full min-w-0 flex-col gap-5 lg:flex-1">
          <ExamDirections partNumber={currentQData?.partNumber} partName={currentQData?.partName} />

          <QuestionCard
            currentQuestion={currentQuestion}
            partNumber={currentQData?.partNumber}
            content={currentQData?.content}
            passageText={currentQData?.passageText}
            imageUrl={currentQData?.imageUrl || currentQData?.groupImageUrl}
            options={currentOptions}
            isFlagged={isFlagged}
            onToggleFlag={onToggleFlag}
            selectedAnswer={selectedAnswer}
            onSelectAnswer={onSelectAnswer}
            onPrevQuestion={onPrevQuestion}
            onNextQuestion={onNextQuestion}
            canGoPrev={canGoPrev}
            canGoNext={canGoNext}
            isReviewMode={isReviewMode}
            correctOption={correctOption}
            explanation={explanation}
            transcript={transcript}
          />
        </section>

        <QuestionMatrix
          currentQuestion={currentQuestion}
          totalQuestions={totalQuestions}
          answeredCount={answeredCount}
          flaggedCount={flaggedCount}
          selectedAnswers={selectedAnswers}
          flaggedQuestions={flaggedQuestions}
          onSelectQuestion={onSelectQuestion}
          parts={matrixParts}
          isReviewMode={isReviewMode}
          reviewAnswers={reviewAnswers}
          correctCount={correctCount}
          wrongCount={wrongCount}
          skippedCount={skippedCount}
        />
      </div>

      {/* Mobile Floating Button to open Question Matrix */}
      <div className="lg:hidden fixed bottom-5 right-5 z-40">
        <button
          type="button"
          onClick={() => setIsMobileMatrixOpen(true)}
          className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <LayoutGrid aria-hidden="true" className="h-4 w-4" />
          <span className="tabular-nums">Câu hỏi {answeredCount}/{totalQuestions}</span>
        </button>
      </div>

      {/* Mobile Question Matrix Drawer Modal */}
      {isMobileMatrixOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsMobileMatrixOpen(false);
          }}
        >
          <div className="bg-white rounded-t-2xl max-h-[82vh] flex flex-col overflow-hidden border-t border-slate-200 shadow-xl animate-in slide-in-from-bottom duration-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">Câu hỏi</span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMatrixOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                aria-label="Đóng bảng câu hỏi"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto">
              <QuestionMatrix
                currentQuestion={currentQuestion}
                totalQuestions={totalQuestions}
                answeredCount={answeredCount}
                flaggedCount={flaggedCount}
                selectedAnswers={selectedAnswers}
                flaggedQuestions={flaggedQuestions}
                onSelectQuestion={(qNum) => {
                  onSelectQuestion(qNum);
                  setIsMobileMatrixOpen(false);
                }}
                parts={matrixParts}
                isReviewMode={isReviewMode}
                reviewAnswers={reviewAnswers}
                correctCount={correctCount}
                wrongCount={wrongCount}
                skippedCount={skippedCount}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
