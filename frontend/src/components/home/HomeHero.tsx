import Link from 'next/link';
import HeroAchievements from './HeroAchievements';
import type { ExamMetaMap } from '@/hooks/useLatestResult';

const STATS = [
  ['200', 'câu hỏi mỗi đề Full Test'],
  ['120', 'phút, tính giờ như thi thật'],
  ['4', 'giọng đọc bản ngữ'],
] as const;

export default function HomeHero({ examMeta }: { examMeta: ExamMetaMap }) {
  return (
    <section className="border-b border-blue-100 bg-surface-container-low py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-12 lg:gap-14 items-center">
        <div>
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight leading-[1.15] text-slate-900">
            Thi thử TOEIC
            <span className="block text-balance text-primary">như phòng thi thật.</span>
          </h1>

          <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-lg text-pretty">
            Đủ 7 Part Listening &amp; Reading, chấm điểm ngay khi nộp bài, kèm đáp án từng câu.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/de-thi"
              className="inline-flex h-11 items-center rounded-lg bg-primary px-5 font-semibold text-white transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Vào luyện đề ngay
            </Link>
            <Link
              href="/quy-che-khao-thi"
              className="inline-flex h-11 items-center rounded-lg border border-slate-200 bg-white px-5 font-semibold text-slate-900 transition-colors hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Quy chế tính điểm
            </Link>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-blue-100 pt-6">
            {STATS.map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-[13px] leading-snug text-slate-500">{label}</dt>
                <dd className="text-2xl font-bold text-blue-700 tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* min-h reserves the measured height of the client-rendered content (stacked on mobile, side by side from sm) so nothing shifts when it arrives. */}
        <div className="grid w-full max-w-3xl mx-auto lg:mr-0 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 min-h-[552px] sm:min-h-[396px]">
          <HeroAchievements examMeta={examMeta} />
        </div>
      </div>
    </section>
  );
}
