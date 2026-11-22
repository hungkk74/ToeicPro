import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import HeroShowcase from './HeroShowcase';

const STATS = [
  ['200', 'Câu hỏi / Đề full'],
  ['120′', 'Đồng hồ đếm ngược'],
  ['4 Giọng', 'Audio chuẩn ETS'],
] as const;

export default function HomeHero() {
  return (
    <section className="bg-slate-50 border-b border-slate-200 py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-12 lg:gap-14 items-center">
        <div>
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-3">
            Hệ thống đào tạo &amp; khảo thí chuẩn ETS
          </p>

          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight leading-[1.15] text-slate-900">
            Đo lường chính xác năng lực{' '}
            <span className="text-blue-600">TOEIC theo thời gian thực.</span>
          </h1>

          <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-lg">
            Mô phỏng 100% giao diện thi trên máy tính, trọn vẹn 7 phần Nghe - Đọc với giọng đọc bản ngữ Anh, Mỹ, Úc, Canada. Báo cáo điểm số và đáp án tức thì sau khi nộp bài.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/de-thi"
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium inline-flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
            >
              <span>Vào luyện đề ngay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/quy-che-khao-thi"
              className="border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-700 px-5 py-2.5 rounded-lg font-medium inline-flex items-center transition-colors cursor-pointer"
            >
              Quy chế tính điểm
            </Link>
          </div>

          <dl className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-3 divide-x divide-slate-200 max-w-md">
            {STATS.map(([value, label]) => (
              <div key={label} className="px-4 first:pl-0 flex flex-col-reverse justify-end">
                <dt className="text-xs text-slate-500 mt-1">{label}</dt>
                <dd className="text-xl sm:text-2xl font-bold whitespace-nowrap text-slate-900 tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <HeroShowcase />
      </div>
    </section>
  );
}
