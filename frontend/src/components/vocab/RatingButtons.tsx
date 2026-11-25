import type { Rating } from '@/services/vocabApi';

const OPTIONS: { rating: Rating; label: string; key: string; style: string }[] = [
  { rating: 'AGAIN', label: 'Chưa nhớ', key: '1', style: 'border-rose-200 text-rose-700 hover:bg-rose-50' },
  { rating: 'HARD', label: 'Hơi nhớ', key: '2', style: 'border-amber-200 text-amber-800 hover:bg-amber-50' },
  { rating: 'GOOD', label: 'Đã nhớ', key: '3', style: 'border-emerald-200 text-emerald-700 hover:bg-emerald-50' },
];

export const RATING_KEYS: Record<string, Rating> = { '1': 'AGAIN', '2': 'HARD', '3': 'GOOD' };

export default function RatingButtons({ disabled, onRate }: { disabled: boolean; onRate: (rating: Rating) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {OPTIONS.map((o) => (
        <button
          key={o.rating}
          type="button"
          disabled={disabled}
          onClick={() => onRate(o.rating)}
          className={`min-h-12 rounded-xl border bg-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${o.style}`}
        >
          {o.label}
          <span className="hidden sm:inline text-xs font-normal opacity-70"> ({o.key})</span>
        </button>
      ))}
    </div>
  );
}
