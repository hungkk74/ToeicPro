'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import FlashCard from '@/components/vocab/FlashCard';
import { EmptyState, ErrorState, LoadingBlock, numberVi } from '@/components/vocab/VocabUi';
import { notifyXp } from '@/components/vocab/XpToast';
import { useCardQueue, useHotkeys } from '@/hooks/useCardQueue';
import { useSavedWords } from '@/hooks/useSavedWords';
import { useVocabQuery } from '@/hooks/useVocabQuery';
import { ApiError } from '@/lib/api-client';
import { invalidateTopics, vocabApi, type VocabWord } from '@/services/vocabApi';

const BATCH = 20;

export default function LearnTopicPage({ params }: { params: { topicId: string } }) {
  const topicId = Number(params.topicId);
  const load = useCallback(() => vocabApi.newWords(topicId, BATCH), [topicId]);
  const { state, reload } = useVocabQuery(load);
  const words = state.status === 'ready' ? state.data.words : null;
  const { current, remaining, error, advance } = useCardQueue<VocabWord>(words);
  const saved = useSavedWords();
  const router = useRouter();
  const [flipped, setFlipped] = useState(false);
  const [learnedNow, setLearnedNow] = useState(0);
  const [restarting, setRestarting] = useState(false);

  useEffect(() => setFlipped(false), [current]);

  const learn = () => {
    if (!current) return;
    const wordId = current.id;
    advance(() =>
      vocabApi.learn(wordId).then(
        (r) => {
          invalidateTopics();
          setLearnedNow((n) => n + 1);
          notifyXp(r.xpGained);
        },
        // Already learned (e.g. in another tab): nothing to retry.
        (err) => {
          if (!(err instanceof ApiError && err.status === 409)) throw err;
        },
      ),
    );
  };
  const skip = () => advance(() => Promise.resolve());
  const restart = async () => {
    if (!window.confirm('Đưa tất cả từ của chủ đề này về hộp 1 để ôn lại từ đầu? Số lần đúng/sai vẫn được giữ.')) return;
    setRestarting(true);
    try {
      await vocabApi.restartTopic(topicId);
      invalidateTopics();
      router.push('/vocab/review');
    } catch {
      setRestarting(false);
    }
  };

  useHotkeys({ Space: () => setFlipped((f) => !f), '1': skip, '3': learn }, Boolean(current));

  if (!Number.isInteger(topicId) || topicId <= 0) {
    return <EmptyState title="Chủ đề không hợp lệ" action={<Link href="/vocab/learn" className="btn-primary">Chọn chủ đề</Link>} />;
  }
  if (state.status === 'loading') return <LoadingBlock label="Đang tải từ mới" />;
  if (state.status === 'error') return <ErrorState onRetry={reload} />;

  if (!current) {
    const limitReached = state.data.remainingToday - learnedNow <= 0;
    const topicDone = !limitReached && state.data.words.length === 0;
    return (
      <EmptyState
        title={limitReached ? 'Bạn đã học đủ từ mới hôm nay' : topicDone ? 'Bạn đã học hết chủ đề này' : 'Đã học hết lượt từ này'}
        description={
          limitReached
            ? 'Ôn lại các thẻ đến hạn để ghi nhớ lâu hơn, ngày mai học tiếp nhé.'
            : topicDone
              ? 'Ôn tập các thẻ đến hạn, hoặc học lại từ đầu để đưa toàn bộ từ về hộp 1.'
              : 'Tải thêm từ mới của chủ đề hoặc chuyển sang ôn tập.'
        }
        action={
          <div className="flex flex-wrap justify-center gap-3">
            {!limitReached && !topicDone && (
              <button type="button" className="btn-primary" onClick={reload}>
                Học thêm
              </button>
            )}
            {topicDone && (
              <button type="button" className="btn-secondary" disabled={restarting} onClick={restart}>
                {restarting ? 'Đang đặt lại...' : 'Học lại từ đầu'}
              </button>
            )}
            <Link href="/vocab/review" className={limitReached ? 'btn-primary' : 'btn-secondary'}>
              Ôn tập
            </Link>
          </div>
        }
      />
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Học từ mới</h1>
        <span className="text-sm text-slate-600 tabular-nums" aria-live="polite">
          Còn {numberVi.format(remaining)} từ · hôm nay còn {numberVi.format(Math.max(0, state.data.remainingToday - learnedNow))} lượt
        </span>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="mt-4">
        <FlashCard
          word={current}
          flipped={flipped}
          onFlip={() => setFlipped((f) => !f)}
          saved={saved.isSaved(current.id)}
          onToggleSave={() => saved.toggle(current.id)}
          onSwipe={(dir) => (dir === 'right' ? learn() : skip())}
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" className="btn-secondary" onClick={skip}>
          Để sau
        </button>
        <button type="button" className="btn-primary" onClick={learn}>
          Đã học
        </button>
      </div>
      <p className="mt-3 text-center text-xs text-slate-500">Phím tắt: Space lật thẻ, 1 Để sau, 3 Đã học.</p>
    </div>
  );
}
