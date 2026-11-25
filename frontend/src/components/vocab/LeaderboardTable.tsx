import type { Leaderboard } from '@/services/vocabApi';
import { numberVi } from './VocabUi';

const TOP_STYLE = ['bg-amber-100 text-amber-800', 'bg-slate-200 text-slate-700', 'bg-orange-100 text-orange-800'];

/** Top entries plus a "your rank" row pinned to the bottom of the table. */
export default function LeaderboardTable({ board, limit }: { board: Leaderboard; limit?: number }) {
  const entries = limit ? board.entries.slice(0, limit) : board.entries;
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {entries.length === 0 ? (
        <p className="p-6 text-sm text-slate-600 text-center">Chưa có ai ghi điểm. Học vài từ để mở màn bảng xếp hạng.</p>
      ) : (
        <ol>
          {entries.map((e) => (
            <li key={`${e.rank}-${e.displayName}`} className="flex items-center gap-3 px-4 min-h-12 border-b border-slate-100 last:border-b-0">
              <span
                className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-bold tabular-nums ${
                  TOP_STYLE[e.rank - 1] ?? 'text-slate-500'
                }`}
              >
                {e.rank}
              </span>
              <span className={`flex-1 min-w-0 truncate text-sm ${e.rank <= 3 ? 'font-semibold text-slate-900' : 'text-slate-700'}`}>
                {e.displayName}
              </span>
              <span className="text-sm font-semibold text-slate-900 tabular-nums">{numberVi.format(e.points)} XP</span>
            </li>
          ))}
        </ol>
      )}
      <div className="sticky bottom-0 flex items-center gap-3 px-4 min-h-12 bg-blue-50 border-t border-blue-100">
        <span className="w-8 h-8 shrink-0 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold tabular-nums">
          {board.me.rank ?? '–'}
        </span>
        <span className="flex-1 text-sm font-semibold text-slate-900">Hạng của bạn</span>
        <span className="text-sm font-semibold text-slate-900 tabular-nums">{numberVi.format(board.me.points)} XP</span>
      </div>
    </div>
  );
}
