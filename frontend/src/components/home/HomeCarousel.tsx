'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const images = [
  {
    src: '/banners/banner.png',
    caption: 'Không gian phòng thi trực tuyến chuẩn hóa',
  },
  {
    src: '/banners/class_study.png',
    caption: 'Luyện đề chuyên sâu theo cấu trúc ETS 2026',
  },
  {
    src: '/banners/disscussion.png',
    caption: 'Phân tích chi tiết từng bẫy đề thi và từ vựng',
  },
  {
    src: '/banners/girl_study.png',
    caption: 'Tự đánh giá tiến độ qua từng lượt làm bài',
  },
  {
    src: '/banners/teacher.png',
    caption: 'Đội ngũ học thuật bám sát đề thi thực tế',
  },
];

export default function HomeCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <section className="border-b border-slate-200 pb-12 sm:pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Editorial & Authentic Typography */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <div className="adm-font-mono text-[11px] font-semibold text-blue-600 tracking-wider uppercase">
              Hệ Thống Đào Tạo &amp; Khảo Thí Chuẩn ETS
            </div>

            <h1 className="adm-font-serif text-[30px] sm:text-[40px] lg:text-[48px] font-bold text-slate-900 leading-snug tracking-tight">
              Đo lường chính xác năng lực{' '}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">
                TOEIC theo thời gian thực.
              </span>
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-xl pt-1">
              Mô phỏng 100% giao diện thi trên máy tính, trọn vẹn 7 phần Nghe - Đọc với giọng đọc bản ngữ Anh, Mỹ, Úc, Canada. Báo cáo điểm số và đáp án tức thì sau khi nộp bài.
            </p>
          </div>

          {/* Key Specs in Minimalist Hairline Columns */}
          <div className="grid grid-cols-3 gap-4 pt-3 border-t border-slate-200 max-w-lg">
            <div className="space-y-0.5">
              <span className="adm-font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">200</span>
              <p className="text-xs text-slate-500 font-medium">Câu hỏi / Đề full</p>
            </div>
            <div className="space-y-0.5 border-l border-slate-200 pl-4">
              <span className="adm-font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">120′</span>
              <p className="text-xs text-slate-500 font-medium">Đồng hồ đếm ngược</p>
            </div>
            <div className="space-y-0.5 border-l border-slate-200 pl-4">
              <span className="adm-font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">4 Giọng</span>
              <p className="text-xs text-slate-500 font-medium">Audio chuẩn ETS</p>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/de-thi"
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20 px-5 py-2.5 rounded-[4px] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <span>Vào luyện đề ngay</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/quy-che-khao-thi"
              className="bg-white text-slate-900 border border-slate-300 hover:bg-blue-50 hover:border-blue-600 hover:text-blue-600 px-4 py-2.5 rounded-[4px] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Quy chế tính điểm</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Frame Banner with Calm Motion */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <div className="relative w-full max-w-lg lg:max-w-none rounded-[4px] border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="relative w-full h-[260px] sm:h-[320px] lg:h-[340px]">
              {images.map((item, index) => (
                <div
                  key={index}
                  className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                    index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'
                  }`}
                >
                  <Image
                    src={item.src}
                    alt={item.caption}
                    fill
                    sizes="(max-width: 768px) 100vw, 40vw"
                    className="object-cover"
                    priority={index === 0}
                  />
                </div>
              ))}

              {/* Side Floating Controls */}
              <button
                type="button"
                onClick={goToPrevious}
                aria-label="Ảnh trước"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-[4px] bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center border border-slate-200 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goToNext}
                aria-label="Ảnh sau"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-[4px] bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center border border-slate-200 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Editorial Caption & Step Indicator */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-white border-t border-slate-200">
              <span className="text-xs text-slate-600 truncate pr-2">
                {images[currentIndex].caption}
              </span>
              <span className="adm-font-mono text-xs font-semibold text-slate-900 shrink-0">
                0{currentIndex + 1} / 0{images.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
