'use client';

import { useState } from 'react';
import { Headphones, Languages, PenLine, type LucideIcon } from 'lucide-react';
import QuizQuestion from '@/components/vocab/QuizQuestion';
import ResultSummary from '@/components/vocab/ResultSummary';
import { ProgressBar } from '@/components/vocab/VocabUi';
import { notifyXp } from '@/components/vocab/XpToast';
import { useVocabQuery } from '@/hooks/useVocabQuery';
import { ApiError } from '@/lib/api-client';
import { invalidateTopics, vocabApi, type PracticeResult, type PracticeStarted, type QuizMode } from '@/services/vocabApi';

const MODES: { mode: QuizMode; title: string; description: string; icon: LucideIcon }[] = [
  { mode: 'MEANING', title: 'Chọn nghĩa', description: 'Xem từ tiếng Anh, chọn nghĩa tiếng Việt.', icon: Languages },
  { mode: 'FILL_BLANK', title: 'Điền từ', description: 'Chọn từ còn thiếu trong câu ví dụ.', icon: PenLine },
  { mode: 'LISTEN', title: 'Nghe', description: 'Nghe phát âm, chọn nghĩa đúng.', icon: Headphones },
];
const SIZES = [10, 20] as const;

const loadTopics = () => vocabApi.topics();

type Phase = { name: 'setup' } | { name: 'quiz'; session: PracticeStarted } | { name: 'result'; session: PracticeStarted; result: PracticeResult };

export default function PracticePage() {
  const topics = useVocabQuery(loadTopics);
  const [phase, setPhase] = useState<Phase>({ name: 'setup' });
  const [mode, setMode] = useState<QuizMode>('MEANING');
  const [size, setSize] = useState<10 | 20>(10);
  const [topicId, setTopicId] = useState<number | ''>('');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = async () => {
    setBusy(true);
    setError(null);
    try {
      const session = await vocabApi.startPractice({ mode, size, ...(topicId ? { topicId } : {}) });
      setAnswers({});
      setIndex(0);
      setPhase({ name: 'quiz', session });
    } catch (err) {
      setError(err instanceof ApiError && err.status === 409 ? 'Chủ đề này chưa đủ từ cho chế độ đã chọn. Hãy chọn chủ đề hoặc chế độ khác.' : 'Không tạo được bài luyện tập. Thử lại sau.');
    } finally {
      setBusy(false);
    }
  };

  const submit = async (session: PracticeStarted) => {
    setBusy(true);
    setError(null);
    try {
      const result = await vocabApi.submitPractice(
        session.sessionId,
        Object.entries(answers).map(([questionId, selectedIndex]) => ({ questionId: Number(questionId), selectedIndex })),
      );
      invalidateTopics();
      notifyXp(result.xpGained);
      setPhase({ name: 'result', session, result });
    } catch (err) {
      setError(err instanceof ApiError && err.status === 409 ? 'Bài này đã được nộp trước đó. Hãy bắt đầu bài mới.' : 'Chưa nộp được bài. Kiểm tra kết nối rồi bấm Nộp bài lần nữa.');
    } finally {
      setBusy(false);
    }
  };

  if (phase.name === 'result') {
    return (
      <ResultSummary
        title="Kết quả luyện tập"
        correct={phase.result.correct}
        total={phase.result.total}
        xpGained={phase.result.xpGained}
        questions={phase.session.questions}
        results={phase.result.results}
        actions={
          <button type="button" className="btn-primary" onClick={() => setPhase({ name: 'setup' })}>
            Luyện bài khác
          </button>
        }
      />
    );
  }

  if (phase.name === 'quiz') {
    const { session } = phase;
    const question = session.questions[index];
    const last = index === session.questions.length - 1;
    return (
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span className="tabular-nums">
            Câu {index + 1}/{session.questions.length}
          </span>
          <span className="tabular-nums">Đã trả lời {Object.keys(answers).length}</span>
        </div>
        <div className="mt-2">
          <ProgressBar value={index + 1} max={session.questions.length} label="Tiến độ bài luyện tập" />
        </div>
        <div className="mt-6">
          <QuizQuestion
            key={question.questionId}
            question={question}
            mode={session.mode}
            selected={answers[question.questionId] ?? null}
            onSelect={(i) => setAnswers((a) => ({ ...a, [question.questionId]: i }))}
            disabled={busy}
          />
        </div>
        {error && (
          <p role="alert" className="mt-4 text-sm text-rose-700">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-between gap-3">
          <button type="button" className="btn-secondary" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
            Câu trước
          </button>
          {last ? (
            <button type="button" className="btn-primary" disabled={busy || Object.keys(answers).length === 0} onClick={() => submit(session)}>
              {busy ? 'Đang nộp...' : 'Nộp bài'}
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={() => setIndex((i) => i + 1)}>
              Câu tiếp
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Luyện tập</h1>
      <p className="mt-1 text-slate-600">Hệ thống ưu tiên các từ bạn hay sai và các thẻ sắp đến hạn ôn.</p>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_20rem] gap-8 items-start">
        <fieldset>
          <legend className="text-sm font-semibold text-slate-900">Chọn chế độ</legend>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {MODES.map(({ mode: m, title, description, icon: Icon }) => {
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMode(m)}
                  className={`rounded-xl border p-5 sm:min-h-44 text-left flex flex-col transition-colors cursor-pointer ${
                    active ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className={`w-11 h-11 rounded-lg flex items-center justify-center ${active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="mt-4 block text-lg font-semibold text-slate-900">{title}</span>
                  <span className="mt-1 block text-sm text-slate-600 leading-relaxed">{description}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <aside className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 lg:sticky lg:top-24 space-y-6">
          <fieldset>
            <legend className="text-sm font-semibold text-slate-900">Số câu</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={size === s}
                  onClick={() => setSize(s)}
                  className={`min-h-11 rounded-lg border font-semibold cursor-pointer ${
                    size === s ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {s} câu
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="practice-topic" className="text-sm font-semibold text-slate-900">
              Chủ đề
            </label>
            <select
              id="practice-topic"
              value={topicId}
              onChange={(e) => setTopicId(e.target.value ? Number(e.target.value) : '')}
              className="mt-2 w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-slate-900"
            >
              <option value="">Tất cả chủ đề</option>
              {topics.state.status === 'ready' &&
                topics.state.data.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
            </select>
          </div>

          {error && (
            <p role="alert" className="text-sm text-rose-700">
              {error}
            </p>
          )}
          <button type="button" className="btn-primary w-full" disabled={busy} onClick={start}>
            {busy ? 'Đang tạo bài...' : 'Bắt đầu luyện tập'}
          </button>
        </aside>
      </div>
    </div>
  );
}
