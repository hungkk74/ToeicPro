'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import FlashCard from '@/components/vocab/FlashCard';
import RatingButtons, { RATING_KEYS } from '@/components/vocab/RatingButtons';
import { EmptyState, ErrorState, LoadingBlock, numberVi } from '@/components/vocab/VocabUi';
import { notifyXp } from '@/components/vocab/XpToast';
import { useCardQueue, useHotkeys } from '@/hooks/useCardQueue';
import { useSavedWords } from '@/hooks/useSavedWords';
import { useVocabQuery } from '@/hooks/useVocabQuery';
import { invalidateTopics, vocabApi, type DueCard, type Rating } from '@/services/vocabApi';

const BATCH = 50;
const loadDue = () => vocabApi.dueCards(BATCH);
const loadSummary = () => vocabApi.reviewSummary();

export default function ReviewPage() {
  const { state, reload } = useVocabQuery(loadDue);
  const summary = useVocabQuery(loadSummary).state;
  const cards = state.status === 'ready' ? state.data : null;
  const { current, remaining, error, advance } = useCardQueue<DueCard>(cards);
  const saved = useSavedWords();
  const [flipped, setFlipped] = useState(false);

  useEffect(() => setFlipped(false), [current]);

  const rate = (rating: Rating) => {
    if (!current || !flipped) return;
    const wordId = current.word.id;
    advance(() =>
      vocabApi.review(wordId, rating).then((r) => {
        invalidateTopics();
        notifyXp(r.xpGained);
      }),
    );
  };

  useHotkeys(
    {
      Space: () => setFlipped((f) => !f),
      ...Object.fromEntries(Object.entries(RATING_KEYS).map(([key, rating]) => [key, () => rate(rating)])),
    },
    Boolean(current),
  );

  if (state.status === 'loading') return <LoadingBlock label="Đang tải thẻ cần ôn" />;
  if (state.status === 'error') return <ErrorState onRetry={reload} />;

  if (!current) {
    return (
      <EmptyState
        title="Hôm nay không còn thẻ cần ôn"
        description="Bạn đã ôn hết các thẻ đến hạn. Học thêm từ mới hoặc làm bài luyện tập nhé."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/vocab/learn" className="btn-primary">
              Học từ mới
            </Link>
            <button type="button" className="btn-secondary" onClick={reload}>
              Kiểm tra lại
            </button>
          </div>
        }
      />
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Ôn tập</h1>
        <span className="text-sm text-slate-600 tabular-nums" aria-live="polite">
          Còn {numberVi.format(remaining)} thẻ
        </span>
      </div>
      {summary.status === 'ready' && (
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          Mới {numberVi.format(summary.data.fresh)} · Đang học {numberVi.format(summary.data.learning)} · Đã thuộc {numberVi.format(summary.data.mastered)}
        </p>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="mt-4">
        <FlashCard
          word={current.word}
          flipped={flipped}
          onFlip={() => setFlipped((f) => !f)}
          saved={saved.isSaved(current.word.id)}
          onToggleSave={() => saved.toggle(current.word.id)}
          onSwipe={(dir) => flipped && rate(dir === 'right' ? 'GOOD' : 'AGAIN')}
        />
      </div>

      <div className="mt-5">
        {flipped ? (
          <RatingButtons disabled={false} onRate={rate} />
        ) : (
          <button type="button" className="btn-primary w-full" onClick={() => setFlipped(true)}>
            Lật thẻ
          </button>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-slate-500">Phím tắt: Space lật thẻ, 1 Chưa nhớ, 2 Hơi nhớ, 3 Đã nhớ. Trên điện thoại có thể vuốt trái/phải.</p>
    </div>
  );
}
