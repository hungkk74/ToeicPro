'use client';

import { ArrowRight } from 'lucide-react';

interface TopPromotionBannerProps {
  onExploreClick?: () => void;
}

export default function TopPromotionBanner({ onExploreClick }: TopPromotionBannerProps) {
  const handleClick = () => {
    if (onExploreClick) {
      onExploreClick();
    } else {
      const el = document.getElementById('courses');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <div className="bg-blue-50/80 border border-blue-200/80 rounded-lg px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      {/* Left Message */}
      <div className="text-xs sm:text-sm leading-relaxed">
        <span className="font-bold text-blue-900 mr-2 text-sm">
          Mục tiêu 750+ TOEIC?
        </span>
        <span className="text-slate-600">
          Lộ trình luyện đề chuẩn ETS với bảng phân tích chi tiết từng dạng câu hỏi và kỹ năng còn yếu.
        </span>
      </div>

      {/* Right Solid CTA Button */}
      <div className="flex items-center self-end sm:self-center shrink-0">
        <button
          type="button"
          onClick={handleClick}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs py-2 px-4 rounded-lg font-medium flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
        >
          <span>Khóa học trọng tâm</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
