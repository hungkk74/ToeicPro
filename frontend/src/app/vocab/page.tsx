'use client';

import Link from 'next/link';
import OwlMascot from '@/components/mascot/OwlMascot';
import LeaderboardTable from '@/components/vocab/LeaderboardTable';
import TopicCard from '@/components/vocab/TopicCard';
import { ErrorState, LoadingBlock, Skeleton, StatCard, numberVi } from '@/components/vocab/VocabUi';
import { useVocabQuery } from '@/hooks/useVocabQuery';
import { vocabApi } from '@/services/vocabApi';

const DUE_PEEK = 100;

const loadSummary = () => Promise.all([vocabApi.stats(), vocabApi.xp(), vocabApi.dueCards(DUE_PEEK)]);
const loadTopics = () => vocabApi.topics();
const loadChallenge = () => vocabApi.challengeToday();
const loadBoard = () => vocabApi.leaderboard('week');

export default function VocabOverviewPage() {
  const summary = useVocabQuery(loadSummary);
  const topics = useVocabQuery(loadTopics);
  const challenge = useVocabQuery(loadChallenge);
  const board = useVocabQuery(loadBoard);

  const due = summary.state.status === 'ready' ? summary.state.data[2].length : null;
  const firstTopicId = topics.state.status === 'ready' ? topics.state.data[0]?.id : undefined;

  return (
    <div className="space-y-10">
      <section className="bg-blue-50/70 border border-blue-100 rounded-2xl p-6 sm:p-8 flex items-center gap-6">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Từ vựng TOEIC</h1>
          <p className="mt-2 text-slate-600">
            {due == null ? 'Đang kiểm tra thẻ cần ôn...' : due > 0 ? `Hôm nay bạn có ${numberVi.format(due)}${due >= DUE_PEEK ? '+' : ''} thẻ cần ôn.` : 'Không còn thẻ cần ôn hôm nay. Học thêm từ mới nhé.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/vocab/review" className="btn-primary">
              Ôn tập ngay{due ? ` (${numberVi.format(due)}${due >= DUE_PEEK ? '+' : ''} thẻ)` : ''}
            </Link>
            <Link href={firstTopicId ? `/vocab/learn/${firstTopicId}` : '/vocab/learn'} className="btn-secondary">
              Học từ mới
            </Link>
          </div>
        </div>
        <OwlMascot size={120} className="hidden sm:block shrink-0" />
      </section>

      <section aria-label="Thống kê">
        {summary.state.status === 'loading' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        )}
        {summary.state.status === 'error' && <ErrorState onRetry={summary.reload} />}
        {summary.state.status === 'ready' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard label="Từ đã thuộc" value={numberVi.format(summary.state.data[0].masteredWords)} hint={`Đã học ${numberVi.format(summary.state.data[0].learnedWords)} từ`} />
            <StatCard label="Độ chính xác" value={summary.state.data[0].accuracy == null ? '—' : `${numberVi.format(summary.state.data[0].accuracy)}%`} />
            <StatCard label="XP hôm nay" value={numberVi.format(summary.state.data[1].today)} hint={`Tuần này ${numberVi.format(summary.state.data[1].week)} XP`} />
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xl font-bold text-slate-900">Chủ đề</h2>
        <div className="mt-4">
          {topics.state.status === 'loading' && <LoadingBlock label="Đang tải chủ đề" />}
          {topics.state.status === 'error' && <ErrorState onRetry={topics.reload} />}
          {topics.state.status === 'ready' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {topics.state.data.map((t) => (
                <TopicCard key={t.id} topic={t} />
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
          <h2 className="text-lg font-bold text-slate-900">Thử thách hôm nay</h2>
          {challenge.state.status === 'loading' && <Skeleton className="mt-4 h-16" />}
          {challenge.state.status === 'error' && <ErrorState onRetry={challenge.reload} />}
          {challenge.state.status === 'ready' && (
            <div className="mt-3">
              {challenge.state.data.status === 'SUBMITTED' ? (
                <p className="text-slate-700">
                  Bạn đã hoàn thành: <strong className="tabular-nums">{numberVi.format(challenge.state.data.score ?? 0)} điểm</strong>, đúng{' '}
                  {challenge.state.data.correctCount}/{challenge.state.data.questionCount} câu.
                </p>
              ) : (
                <p className="text-slate-700">
                  {challenge.state.data.questionCount} câu, 10 giây mỗi câu. Trả lời nhanh và liên tiếp đúng để nhân điểm.
                </p>
              )}
              <Link href="/vocab/challenge" className={`mt-4 ${challenge.state.data.status === 'SUBMITTED' ? 'btn-secondary' : 'btn-primary'}`}>
                {challenge.state.data.status === 'SUBMITTED' ? 'Xem lại' : challenge.state.data.status === 'IN_PROGRESS' ? 'Làm tiếp' : 'Bắt đầu'}
              </Link>
            </div>
          )}
        </section>

        <section>
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-bold text-slate-900">Xếp hạng tuần</h2>
            <Link href="/vocab/leaderboard" className="text-sm font-medium text-blue-600 hover:underline">
              Xem tất cả
            </Link>
          </div>
          <div className="mt-3">
            {board.state.status === 'loading' && <LoadingBlock label="Đang tải bảng xếp hạng" rows={2} />}
            {board.state.status === 'error' && <ErrorState onRetry={board.reload} />}
            {board.state.status === 'ready' && <LeaderboardTable board={board.state.data} limit={5} />}
          </div>
        </section>
      </div>
    </div>
  );
}
