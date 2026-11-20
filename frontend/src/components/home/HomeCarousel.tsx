'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function HomeCarousel() {
  return (
    <section className="relative overflow-hidden bg-slate-50 border-b border-slate-200 py-20 lg:py-24">
      {/* Right Background Image */}
      <div className="absolute inset-y-0 right-0 w-full lg:w-[58%] object-cover z-0">
        <Image
          src="/banners/banner.png"
          alt="Không gian phòng thi trực tuyến chuẩn hóa"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 58vw"
          className="object-cover object-center brightness-95 contrast-105"
        />
      </div>

      {/* Fade Overlay */}
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-slate-50 via-slate-50/60 via-35% to-transparent pointer-events-none" />

      {/* Content Container */}
      <div className="max-w-7xl mx-auto px-6 relative z-20">
        <div className="max-w-2xl">
          {/* Eyebrow */}
          <div className="inline-flex bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-xs font-semibold mb-4">
            HỆ THỐNG ĐÀO TẠO &amp; KHẢO THÍ CHUẨN ETS
          </div>

          {/* Main Title */}
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight leading-[1.15] text-slate-900">
            Đo lường chính xác năng lực{' '}
            <span className="text-blue-600">TOEIC theo thời gian thực.</span>
          </h1>

          {/* Description */}
          <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-lg">
            Mô phỏng 100% giao diện thi trên máy tính, trọn vẹn 7 phần Nghe - Đọc với giọng đọc bản ngữ Anh, Mỹ, Úc, Canada. Báo cáo điểm số và đáp án tức thì sau khi nộp bài.
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex gap-3">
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
              <span>Quy chế tính điểm</span>
            </Link>
          </div>

          {/* Metric Stats */}
          <div className="mt-10 pt-8 border-t border-slate-200/80 grid grid-cols-3 gap-6 max-w-md">
            <div className="border-l-2 border-blue-600 pl-3">
              <div className="text-2xl font-bold text-slate-900 tabular-nums">200</div>
              <div className="text-xs text-slate-500 mt-1">Câu hỏi / Đề full</div>
            </div>
            <div className="border-l-2 border-blue-600 pl-3">
              <div className="text-2xl font-bold text-slate-900 tabular-nums">120′</div>
              <div className="text-xs text-slate-500 mt-1">Đồng hồ đếm ngược</div>
            </div>
            <div className="border-l-2 border-blue-600 pl-3">
              <div className="text-2xl font-bold text-slate-900 tabular-nums">4 Giọng</div>
              <div className="text-xs text-slate-500 mt-1">Audio chuẩn ETS</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
