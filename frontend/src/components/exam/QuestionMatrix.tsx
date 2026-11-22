export interface MatrixPartItem {
  partNumber: number;
  name: string;
  questions: number[];
}

interface QuestionMatrixProps {
  currentQuestion: number;
  totalQuestions: number;
  answeredCount: number;
  flaggedCount: number;
  selectedAnswers: Record<number, string>;
  flaggedQuestions: Record<number, boolean>;
  onSelectQuestion: (qNum: number) => void;
  parts?: MatrixPartItem[];
  isReviewMode?: boolean;
  reviewAnswers?: Record<number, { isCorrect: boolean; selectedOption?: string; correctOption: string }>;
  correctCount?: number;
  wrongCount?: number;
  skippedCount?: number;
}

const DEFAULT_PARTS: MatrixPartItem[] = [
  { partNumber: 1, name: 'Part 1: Mô tả tranh', questions: Array.from({ length: 6 }, (_, i) => i + 1) },
  { partNumber: 2, name: 'Part 2: Hỏi và đáp', questions: Array.from({ length: 25 }, (_, i) => i + 7) },
  { partNumber: 3, name: 'Part 3: Hội thoại', questions: Array.from({ length: 39 }, (_, i) => i + 32) },
  { partNumber: 4, name: 'Part 4: Bài nói ngắn', questions: Array.from({ length: 30 }, (_, i) => i + 71) },
  { partNumber: 5, name: 'Part 5: Điền câu', questions: Array.from({ length: 30 }, (_, i) => i + 101) },
  { partNumber: 6, name: 'Part 6: Điền đoạn văn', questions: Array.from({ length: 16 }, (_, i) => i + 131) },
  { partNumber: 7, name: 'Part 7: Đọc hiểu', questions: Array.from({ length: 54 }, (_, i) => i + 147) },
];

function Legend({ swatch, label, value }: { swatch: string; label: string; value: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${swatch}`} />
      {label}
      <strong className="font-semibold text-slate-900 tabular-nums">{value}</strong>
    </span>
  );
}

export default function QuestionMatrix({
  currentQuestion,
  totalQuestions,
  answeredCount,
  flaggedCount,
  selectedAnswers,
  flaggedQuestions,
  onSelectQuestion,
  parts,
  isReviewMode = false,
  reviewAnswers,
  correctCount = 0,
  wrongCount = 0,
  skippedCount = 0,
}: QuestionMatrixProps) {
  const displayParts = parts && parts.length > 0 ? parts : DEFAULT_PARTS;
  const percent = totalQuestions > 0 ? Math.round(((isReviewMode ? correctCount : answeredCount) / totalQuestions) * 100) : 0;

  return (
    <aside
      aria-label="Danh sách câu hỏi"
      className="flex w-full shrink-0 flex-col rounded-xl border border-slate-200 bg-white lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)] lg:w-[320px]"
    >
      <div className="rounded-t-xl border-b border-blue-100 bg-blue-50 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-blue-900">{isReviewMode ? 'Kết quả' : 'Câu hỏi'}</h2>
          <p className="text-sm font-medium text-blue-800 tabular-nums">
            {isReviewMode ? `Đúng ${correctCount}/${totalQuestions}` : `${answeredCount}/${totalQuestions} đã làm`}
            <span className="ml-1.5 text-blue-600/70">{percent}%</span>
          </p>
        </div>
        <div className="mt-2.5 flex h-1.5 overflow-hidden rounded-full bg-white">
          {isReviewMode ? (
            <>
              <div className="bg-emerald-500" style={{ width: `${totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0}%` }} />
              <div className="bg-rose-500" style={{ width: `${totalQuestions > 0 ? (wrongCount / totalQuestions) * 100 : 0}%` }} />
            </>
          ) : (
            <div className="bg-primary transition-[width] duration-300" style={{ width: `${percent}%` }} />
          )}
        </div>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700">
          {isReviewMode ? (
            <>
              <Legend swatch="bg-emerald-500" label="Đúng" value={correctCount} />
              <Legend swatch="bg-rose-500" label="Sai" value={wrongCount} />
              <Legend swatch="border border-slate-300 bg-white" label="Bỏ trống" value={skippedCount} />
            </>
          ) : (
            <>
              <Legend swatch="bg-primary" label="Đã làm" value={answeredCount} />
              <Legend swatch="border-2 border-amber-500 bg-white" label="Đặt cờ" value={flaggedCount} />
              <Legend
                swatch="border border-slate-300 bg-white"
                label="Chưa làm"
                value={Math.max(0, totalQuestions - answeredCount)}
              />
            </>
          )}
        </p>
      </div>

      <div className="overflow-y-auto p-4">
        {displayParts.map((part, pIdx) => {
          const partDone = isReviewMode
            ? part.questions.filter((q) => reviewAnswers?.[q]?.isCorrect).length
            : part.questions.filter((q) => Boolean(selectedAnswers[q])).length;
          return (
            <section key={part.partNumber} className={pIdx > 0 ? 'mt-5' : ''}>
              <div className="flex items-center justify-between gap-2 text-xs">
                <h3 className="font-semibold text-slate-700">{part.name}</h3>
                <span className="text-slate-400 tabular-nums">
                  {partDone}/{part.questions.length}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-6 gap-1.5">
                {part.questions.map((qNum) => {
                  const isCurrent = currentQuestion === qNum;
                  const isAnswered = Boolean(selectedAnswers[qNum]);
                  const isFlagged = Boolean(flaggedQuestions[qNum]);
                  const revItem = reviewAnswers?.[qNum];

                  let cell = 'border border-slate-200 bg-white text-slate-600 hover:border-slate-400';
                  let state = 'chưa làm';
                  if (isReviewMode) {
                    if (revItem?.isCorrect) {
                      cell = 'bg-emerald-500 text-white';
                      state = 'đúng';
                    } else if (revItem?.selectedOption != null) {
                      cell = 'bg-rose-500 text-white';
                      state = `sai, bạn chọn ${revItem.selectedOption}`;
                    } else {
                      state = 'bỏ trống';
                    }
                  } else {
                    if (isAnswered) {
                      cell = 'bg-primary text-white';
                      state = 'đã làm';
                    }
                    if (isFlagged) {
                      cell = `${isAnswered ? 'bg-primary text-white' : 'bg-white text-slate-700'} border-2 border-amber-500`;
                      state += ', đặt cờ';
                    }
                  }

                  return (
                    <button
                      key={qNum}
                      type="button"
                      aria-label={`Câu ${qNum}: ${state}`}
                      aria-current={isCurrent ? 'step' : undefined}
                      onClick={() => onSelectQuestion(qNum)}
                      className={`h-8 rounded-md text-xs font-medium tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${cell} ${
                        isCurrent ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                      }`}
                    >
                      {qNum}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </aside>
  );
}
