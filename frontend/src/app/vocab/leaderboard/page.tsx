'use client';

import { useCallback, useState } from 'react';
import LeaderboardTable from '@/components/vocab/LeaderboardTable';
import { ErrorState, LoadingBlock } from '@/components/vocab/VocabUi';
import { useVocabQuery } from '@/hooks/useVocabQuery';
import { vocabApi, type LeaderboardScope } from '@/services/vocabApi';

const SCOPES: { scope: LeaderboardScope; label: string }[] = [
  { scope: 'week', label: 'Tuần này' },
  { scope: 'all', label: 'Mọi thời đại' },
];

export default function LeaderboardPage() {
  const [scope, setScope] = useState<LeaderboardScope>('week');
  const load = useCallback(() => vocabApi.leaderboard(scope), [scope]);
  const { state, reload } = useVocabQuery(load);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-slate-900">Bảng xếp hạng</h1>
      <p className="mt-1 text-sm text-slate-600">Tính theo XP từ học, ôn tập, luyện tập và thử thách. Bảng tuần bắt đầu lại vào thứ Hai.</p>

      <div role="tablist" aria-label="Phạm vi xếp hạng" className="mt-5 inline-flex p-1 rounded-lg bg-slate-100">
        {SCOPES.map((s) => (
          <button
            key={s.scope}
            type="button"
            role="tab"
            aria-selected={scope === s.scope}
            onClick={() => setScope(s.scope)}
            className={`min-h-10 px-4 rounded-md text-sm transition-colors cursor-pointer ${
              scope === s.scope ? 'bg-white text-slate-900 font-semibold shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {state.status === 'loading' && <LoadingBlock label="Đang tải bảng xếp hạng" />}
        {state.status === 'error' && <ErrorState onRetry={reload} />}
        {state.status === 'ready' && <LeaderboardTable board={state.data} />}
      </div>
    </div>
  );
}
