'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import FlashCard from '@/components/vocab/FlashCard';
import { EmptyState, ErrorState, LoadingBlock, numberVi } from '@/components/vocab/VocabUi';
import { useCardQueue, useHotkeys } from '@/hooks/useCardQueue';
import { useSavedWords } from '@/hooks/useSavedWords';
import { useVocabQuery } from '@/hooks/useVocabQuery';
import { ApiError } from '@/lib/api-client';
import { invalidateTopics, vocabApi, type FlashCardItem } from '@/services/vocabApi';

const BATCH = 20;
/** The server reports "no daily limit" (VIP, admin) as a huge number. */
const UNLIMITED_FROM = 1_000_000;

export default function FlashcardPage({ params }: { params: { topicId: string } }) {
  const topicId = Number(params.topicId);
  const load = useCallback(() => vocabApi.flashCards(topicId, BATCH), [topicId]);
  const { state, reload } = useVocabQuery(load);
  const cards = state.status === 'ready' ? state.data.cards : null;
  const { current, remaining, error, advance } = useCardQueue<FlashCardItem>(cards);
  const saved = useSavedWords();
  const [flipped, setFlipped] = useState(false);
  const [learnedNow, setLearnedNow] = useState(0);
  const [limitHit, setLimitHit] = useState(false);

  useEffect(() => setFlipped(false), [current]);

  const answer = (known: boolean) => {
    if (!current) return;
    const { word, learned } = current;
    // A new word the user does not know yet has nothing to save; it only returns later in this session.
    const send =
      !known && !learned
        ? () => Promise.resolve()
        : () =>
            vocabApi.answerCard(word.id, known).then(
              (r) => {
                if (r.newlyLearned) {
                  invalidateTopics();
                  setLearnedNow((n) => n + 1);
                }
              },
              (err) => {
                // Daily limit reached in another tab: the card is dropped, not retried.
                if (err instanceof ApiError && err.status === 409) {
                  setLimitHit(true);
                  return;
                }
                throw err;
              },
            );
    advance(send, { requeue: !known });
  };

  useHotkeys({ Space: () => setFlipped((f) => !f), '1': () => answer(false), '2': () => answer(true) }, Boolean(current));

  if (!Number.isInteger(topicId) || topicId <= 0) {
    return <EmptyState title="Chủ đề không hợp lệ" action={<Link href="/vocab/learn" className="btn-primary">Chọn chủ đề</Link>} />;
  }
  if (state.status === 'loading') return <LoadingBlock label="Đang tải flashcard" />;
  if (state.status === 'error') return <ErrorState onRetry={reload} />;

  if (!current) {
    const empty = state.data.cards.length === 0;
    return (
      <EmptyState
        title={empty ? 'Chủ đề này chưa có từ' : 'Bạn đã xong phiên flashcard'}
        description={
          empty
            ? 'Hãy chọn chủ đề khác.'
            : limitHit
              ? 'Hôm nay bạn đã dùng hết lượt từ mới. Hãy luyện tập để nhớ lâu hơn, hoặc nâng cấp VIP để học không giới hạn.'
              : 'Học tiếp phiên mới hoặc chuyển sang luyện tập để kiểm tra lại.'
        }
        action={
          <div className="flex flex-wrap justify-center gap-3">
            {!empty && (
              <button type="button" className="btn-primary" onClick={reload}>
                Học tiếp
              </button>
            )}
            <Link href="/vocab/practice" className="btn-secondary">
              Luyện tập
            </Link>
            <Link href="/vocab/learn" className="btn-secondary">
              Chọn chủ đề
            </Link>
          </div>
        }
      />
    );
  }

  const unlimited = state.data.remainingToday >= UNLIMITED_FROM;
  return (
    <div className="max-w-xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-slate-900">Flashcard</h1>
        <span className="text-sm text-slate-600 tabular-nums" aria-live="polite">
          Còn {numberVi.format(remaining)} thẻ ·{' '}
          {unlimited ? 'không giới hạn từ mới (VIP)' : `hôm nay còn ${numberVi.format(Math.max(0, state.data.remainingToday - learnedNow))} từ mới`}
        </span>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <p className="mt-4 text-xs font-semibold text-slate-600">{current.learned ? 'Ôn lại' : 'Từ mới'}</p>
      <div className="mt-1">
        <FlashCard
          word={current.word}
          flipped={flipped}
          onFlip={() => setFlipped((f) => !f)}
          saved={saved.isSaved(current.word.id)}
          onToggleSave={() => saved.toggle(current.word.id)}
          onSwipe={(dir) => answer(dir === 'right')}
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" className="btn-secondary" onClick={() => answer(false)}>
          Chưa nhớ
        </button>
        <button type="button" className="btn-primary" onClick={() => answer(true)}>
          Đã nhớ
        </button>
      </div>
      <p className="mt-3 text-center text-xs text-slate-500">Phím tắt: Space lật thẻ, 1 Chưa nhớ, 2 Đã nhớ. Thẻ chưa nhớ sẽ quay lại cuối phiên.</p>
    </div>
  );
}
