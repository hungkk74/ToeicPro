import Link from 'next/link';
import type { LatestResult, LatestResultState } from '@/hooks/useLatestResult';

export type BubblePlacement = 'top' | 'bottom';

interface OwlResultBubbleProps {
  id: string;
  state: LatestResultState;
  /** Side of the owl the bubble sits on; the tail points back at the owl. */
  placement: BubblePlacement;
  className?: string;
}

const CTA_CLASS =
  'w-full inline-flex items-center justify-center rounded-xl bg-primary hover:bg-primary-container text-white text-sm font-semibold px-4 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2';

export default function OwlResultBubble({ id, state, placement, className = '' }: OwlResultBubbleProps) {
  return (
    <div
      id={id}
      data-placement={placement}
      className={`owl-bubble relative w-full rounded-[18px] border-2 border-blue-200 bg-white px-5 py-[18px] shadow-lg shadow-blue-800/10 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-blue-200 bg-white ${
          placement === 'top' ? '-bottom-[8px] border-b-2 border-r-2' : '-top-[8px] border-l-2 border-t-2'
        }`}
      />
      {state.status === 'loading' && <BubbleSkeleton />}
      {state.status === 'error' && (
        <BubbleMessage text="Chưa tải được kết quả gần nhất." ctaHref="/de-thi" ctaLabel="Vào kho đề thi →" />
      )}
      {state.status === 'ready' &&
        (state.result ? (
          <ResultContent result={state.result} />
        ) : (
          <BubbleMessage
            text="Chưa có bài thi nào. Thử một Mini Test 15 phút nhé!"
            ctaHref="/de-thi?category=mini"
            ctaLabel="Làm Mini Test →"
          />
        ))}
    </div>
  );
}

function ResultContent({ result }: { result: LatestResult }) {
  const details = [
    result.listeningScore != null ? `Listening ${result.listeningScore}` : null,
    result.readingScore != null ? `Reading ${result.readingScore}` : null,
    result.completedDate,
  ]
    .filter(Boolean)
    .join(' · ');
  const delta = result.scoreDelta;

  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs text-slate-500">Lần gần nhất · {result.examLabel}</p>
      <p className="text-3xl font-bold leading-tight text-primary tabular-nums">
        {result.totalScore} / {result.maxScore}
      </p>
      <p className="text-[13px] text-slate-600 tabular-nums">{details}</p>
      {delta ? (
        <p className={`text-xs font-semibold tabular-nums ${delta > 0 ? 'text-green-700' : 'text-orange-700'}`}>
          {delta > 0 ? `+${delta}` : delta} điểm so với lần trước
        </p>
      ) : null}
      <Link href={result.reviewHref} className={CTA_CLASS}>
        Xem kết quả chi tiết →
      </Link>
    </div>
  );
}

function BubbleMessage({ text, ctaHref, ctaLabel }: { text: string; ctaHref: string; ctaLabel: string }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-slate-700 leading-relaxed">{text}</p>
      <Link href={ctaHref} className={CTA_CLASS}>
        {ctaLabel}
      </Link>
    </div>
  );
}

function BubbleSkeleton() {
  const bar = 'rounded bg-slate-100 animate-pulse motion-reduce:animate-none';
  return (
    <div className="flex flex-col gap-2" aria-busy="true" aria-label="Đang tải kết quả gần nhất">
      <div className={`h-3 w-32 ${bar}`} />
      <div className={`h-8 w-40 ${bar}`} />
      <div className={`h-3 w-56 ${bar}`} />
      <div className={`mt-1 h-10 w-full rounded-xl ${bar}`} />
    </div>
  );
}
