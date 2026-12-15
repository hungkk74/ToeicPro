import { Check, X } from 'lucide-react';
import type { ReactNode } from 'react';
import OwlMascot from '@/components/mascot/OwlMascot';
import type { QuestionResult, QuizQuestionDto } from '@/services/vocabApi';
import { numberVi } from './VocabUi';

interface ResultSummaryProps {
  title: string;
  correct: number;
  total: number;
  xpGained?: number;
  extra?: ReactNode;
  questions: QuizQuestionDto[];
  results: QuestionResult[];
  actions: ReactNode;
}

export default function ResultSummary({ title, correct, total, xpGained, extra, questions, results, actions }: ResultSummaryProps) {
  const options = new Map(questions.map((q) => [q.questionId, q.options]));
  return (
    <div className="max-w-4xl mx-auto">
      <section className="bg-blue-50/70 border border-blue-100 rounded-2xl p-6 flex items-center gap-5">
        <OwlMascot size={88} active className="shrink-0" />
        <div>
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1 text-slate-700">
            Đúng <strong className="tabular-nums">{correct}/{total}</strong> câu
            {xpGained != null && (
              <>
                {' · '}
                <strong className="text-blue-700 tabular-nums">+{numberVi.format(xpGained)} XP</strong>
              </>
            )}
          </p>
          {extra}
        </div>
      </section>

      <div className="mt-5 flex flex-wrap gap-3">{actions}</div>

      <h2 className="mt-8 text-lg font-bold text-slate-900">Đáp án chi tiết</h2>
      <ol className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-3">
        {results.map((r, i) => {
          const opts = options.get(r.questionId) ?? [];
          return (
            <li key={r.questionId} className="bg-white rounded-xl border border-slate-200 p-4 flex gap-3">
              <span
                aria-label={r.correct ? 'Đúng' : 'Sai'}
                className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center ${r.correct ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}
              >
                {r.correct ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
              </span>
              <div className="min-w-0 text-sm">
                <p className="font-semibold text-slate-900">
                  {i + 1}. {r.word.word} <span className="font-normal text-slate-500">· {r.word.meaningVi}</span>
                </p>
                <p className="mt-1 text-slate-700">
                  Đáp án: <strong>{opts[r.correctIndex]}</strong>
                  {!r.correct && <span className="text-slate-500"> · Bạn chọn: {r.selectedIndex == null ? 'bỏ trống' : opts[r.selectedIndex]}</span>}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
