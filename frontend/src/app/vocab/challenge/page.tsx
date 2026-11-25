'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import OwlMascot from '@/components/mascot/OwlMascot';
import ChallengeTimer from '@/components/vocab/ChallengeTimer';
import QuizQuestion from '@/components/vocab/QuizQuestion';
import ResultSummary from '@/components/vocab/ResultSummary';
import { ErrorState, LoadingBlock, numberVi } from '@/components/vocab/VocabUi';
import { notifyXp } from '@/components/vocab/XpToast';
import { useVocabQuery } from '@/hooks/useVocabQuery';
import { ApiError } from '@/lib/api-client';
import { invalidateLeaderboard, vocabApi, type ChallengeResult, type ChallengeStarted, type QuizAnswer } from '@/services/vocabApi';

const SECONDS_PER_QUESTION = 10;
const loadToday = () => vocabApi.challengeToday();
const dateVi = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long', day: '2-digit', month: '2-digit' });

type Phase =
  | { name: 'intro' }
  | { name: 'playing'; started: ChallengeStarted }
  | { name: 'submitting'; started: ChallengeStarted }
  | { name: 'failed'; started: ChallengeStarted; message: string; canRetry: boolean }
  | { name: 'result'; started: ChallengeStarted; result: ChallengeResult; rank: number | null };

export default function ChallengePage() {
  const today = useVocabQuery(loadToday);
  const [phase, setPhase] = useState<Phase>({ name: 'intro' });
  const [index, setIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const answers = useRef<QuizAnswer[]>([]);
  const questionStart = useRef(0);

  const playing = phase.name === 'playing';
  useEffect(() => {
    if (!playing) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [playing]);

  useEffect(() => {
    questionStart.current = performance.now();
  }, [index, playing]);

  const start = async (challengeId: number) => {
    setError(null);
    try {
      const started = await vocabApi.startChallenge(challengeId);
      answers.current = [];
      setIndex(0);
      setPhase({ name: 'playing', started });
    } catch (err) {
      setError(err instanceof ApiError && err.status === 409 ? 'Bạn đã làm thử thách hôm nay. Hẹn gặp lại vào ngày mai!' : 'Không bắt đầu được thử thách. Thử lại sau.');
      today.reload();
    }
  };

  const submit = useCallback(async (started: ChallengeStarted) => {
    setPhase({ name: 'submitting', started });
    try {
      const result = await vocabApi.submitChallenge(started.challengeId, answers.current);
      notifyXp(result.xpGained, 'Hoàn thành thử thách hôm nay');
      invalidateLeaderboard();
      const rank = await vocabApi
        .leaderboard('week')
        .then((b) => b.me.rank)
        .catch(() => null);
      setPhase({ name: 'result', started, result, rank });
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      const message =
        status === 409
          ? 'Bài thử thách này đã được nộp trước đó, kết quả vẫn được giữ nguyên.'
          : status === 400
            ? 'Lượt làm bài đã quá thời gian cho phép nên không được tính.'
            : 'Chưa nộp được bài. Kiểm tra kết nối rồi thử lại.';
      // Only network-type failures are worth resubmitting; the answers are still in memory.
      setPhase({ name: 'failed', started, message, canRetry: status === 0 || status >= 500 });
    }
  }, []);

  const next = (started: ChallengeStarted, selectedIndex: number | null) => {
    const question = started.questions[index];
    if (selectedIndex != null) {
      answers.current.push({ questionId: question.questionId, selectedIndex, timeMs: Math.round(performance.now() - questionStart.current) });
    }
    if (index + 1 < started.questions.length) setIndex(index + 1);
    else void submit(started);
  };

  if (phase.name === 'result') {
    const { result, started, rank } = phase;
    return (
      <ResultSummary
        title={`${numberVi.format(result.score)} điểm`}
        correct={result.correct}
        total={result.total}
        xpGained={result.xpGained}
        extra={rank != null && <p className="mt-1 text-sm text-slate-600">Hạng tuần hiện tại: #{numberVi.format(rank)}</p>}
        questions={started.questions}
        results={result.results}
        actions={
          <Link href="/vocab/leaderboard" className="btn-primary">
            Xem bảng xếp hạng
          </Link>
        }
      />
    );
  }

  if (phase.name === 'failed') {
    return (
      <div className="max-w-xl mx-auto">
        <div role="alert" className="bg-white rounded-xl border border-slate-200 p-6 text-center">
          <p className="text-slate-800">{phase.message}</p>
          <div className="mt-5 flex justify-center gap-3">
            {phase.canRetry && (
              <button type="button" className="btn-primary" onClick={() => submit(phase.started)}>
                Nộp lại
              </button>
            )}
            <Link href="/vocab" className="btn-secondary">
              Về trang Từ vựng
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (phase.name === 'playing' || phase.name === 'submitting') {
    const { started } = phase;
    if (phase.name === 'submitting' || index >= started.questions.length) return <LoadingBlock label="Đang chấm bài" rows={2} />;
    const question = started.questions[index];
    return (
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span className="tabular-nums">
            Câu {index + 1}/{started.questions.length}
          </span>
          <span>Chọn đáp án là chuyển câu ngay</span>
        </div>
        <div className="mt-3">
          <ChallengeTimer key={question.questionId} durationMs={SECONDS_PER_QUESTION * 1000} onExpire={() => next(started, null)} />
        </div>
        <div className="mt-6">
          <QuizQuestion key={question.questionId} question={question} mode="MEANING" selected={null} onSelect={(i) => next(started, i)} />
        </div>
      </div>
    );
  }

  if (today.state.status === 'loading') return <LoadingBlock label="Đang tải thử thách hôm nay" rows={2} />;
  if (today.state.status === 'error') return <ErrorState onRetry={today.reload} />;

  const info = today.state.data;
  const done = info.status === 'SUBMITTED';
  return (
    <div className="max-w-xl mx-auto text-center">
      <OwlMascot size={110} className="mx-auto" />
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Thử thách hằng ngày</h1>
      <p className="mt-1 text-sm text-slate-500">{dateVi.format(new Date(`${info.date}T00:00:00+07:00`))}</p>
      {done ? (
        <p className="mt-4 text-slate-700">
          Bạn đã hoàn thành với <strong className="tabular-nums">{numberVi.format(info.score ?? 0)} điểm</strong>, đúng {info.correctCount}/{info.questionCount} câu. Thử thách mới mở lúc 0 giờ.
        </p>
      ) : (
        <ul className="mt-5 text-left text-sm text-slate-700 bg-white rounded-xl border border-slate-200 p-5 space-y-2">
          <li>{info.questionCount} câu chọn nghĩa, mỗi câu 10 giây; hết giờ sẽ tự chuyển câu.</li>
          <li>Trả lời càng nhanh càng được thêm điểm; đúng liên tiếp nhân điểm tới x1,5.</li>
          <li>Mỗi ngày làm một lần; đã bắt đầu thì cần nộp bài trong 10 phút.</li>
        </ul>
      )}
      {error && (
        <p role="alert" className="mt-4 text-sm text-rose-700">
          {error}
        </p>
      )}
      <div className="mt-6 flex justify-center gap-3">
        {done ? (
          <Link href="/vocab/leaderboard" className="btn-primary">
            Xem bảng xếp hạng
          </Link>
        ) : (
          <button type="button" className="btn-primary" onClick={() => start(info.challengeId)}>
            {info.status === 'IN_PROGRESS' ? 'Làm tiếp' : 'Bắt đầu'}
          </button>
        )}
      </div>
    </div>
  );
}
