'use client';

import { useState, useMemo } from 'react';
import { CourseItem } from '@/constants/mockCourses';
import { Search } from 'lucide-react';

interface CourseCatalogProps {
  courses: CourseItem[];
}

const CATEGORY_TABS = [
  { key: 'all', label: 'Tất cả khóa học' },
  { key: 'Nền tảng 500–650+', label: 'Nền tảng' },
  { key: 'Bứt phá 750–850+', label: 'Bứt phá' },
  { key: 'Luyện đề 30 ngày', label: 'Luyện đề' },
  { key: 'TOEIC Pro Master', label: 'Chuyên sâu' },
];

export default function CourseCatalog({ courses }: CourseCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      if (activeCategory !== 'all' && c.tag !== activeCategory) {
        return false;
      }
      if (!searchQuery) return true;
      const lowerQuery = searchQuery.toLowerCase();
      return (
        c.title.toLowerCase().includes(lowerQuery) ||
        c.desc.toLowerCase().includes(lowerQuery)
      );
    });
  }, [courses, searchQuery, activeCategory]);

  return (
    <section id="courses" className="space-y-6">
      {/* Header section */}
      <div className="pb-3 border-b border-slate-200 flex flex-col md:flex-row md:items-end justify-between gap-2">
        <div>
          <div className="adm-font-mono text-[11px] font-semibold text-blue-600 tracking-wider uppercase">
            Chương Trình Đào Tạo
          </div>
          <h2 className="adm-font-serif text-2xl sm:text-3xl text-slate-900 font-bold leading-snug tracking-tight mt-0.5">
            Khóa Học TOEIC Trọng Tâm
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm mt-1">
            Lộ trình bài giảng video chuyên sâu, bài tập thực hành theo từng dạng câu hỏi và ngân hàng đề thi.
          </p>
        </div>
      </div>

      {/* Filter Box */}
      <div className="relative z-20 bg-white rounded-[4px] p-4 sm:p-5 border border-slate-200 space-y-4 shadow-xs">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm khóa học..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-[4px] pl-9 pr-4 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
          />
        </div>

        {/* Top Row: Segmented Control Tabs + Counter */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="inline-flex p-1 bg-slate-100 rounded-[4px] flex-wrap gap-1 border border-slate-200">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveCategory(tab.key)}
                  className={`px-3 py-1.5 rounded-[3px] text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 font-medium'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 text-xs text-slate-500">
            <span className="whitespace-nowrap">
              Hiển thị: <strong className="font-semibold text-slate-900 adm-font-mono">{filteredCourses.length}</strong> khóa học
            </span>
          </div>
        </div>
      </div>

      {/* Grid */}
      {filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <article
              key={course.id}
              className="bg-white rounded-[4px] p-5 border border-slate-200 hover:border-blue-600 hover:shadow-md hover:shadow-blue-600/5 transition-all flex flex-col justify-between shadow-xs"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-[3px] adm-font-mono text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                    {course.tag}
                  </span>
                  <span className="material-symbols-outlined text-slate-400 text-[18px]">
                    school
                  </span>
                </div>

                <div>
                  <h3 className="adm-font-serif text-base text-slate-900 tracking-tight font-bold leading-snug">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {course.desc}
                  </p>
                </div>

                <div className="space-y-1.5 p-2.5 rounded-[4px] bg-slate-50 text-xs text-slate-600 border border-slate-200">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-slate-400">
                      video_library
                    </span>
                    <span className="font-medium text-slate-900">{course.lessons}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-slate-400">
                      assignment
                    </span>
                    <span className="text-slate-600">{course.tests}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3.5 mt-3.5 flex items-center justify-between gap-2 border-t border-slate-200">
                <div className="flex items-baseline gap-1.5">
                  <span className="adm-font-mono text-base text-slate-900 font-bold tabular-nums">
                    {course.price}
                  </span>
                  <span className="adm-font-mono text-xs text-slate-400 line-through tabular-nums">
                    {course.originalPrice}
                  </span>
                </div>
                <button
                  className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-600/20 text-xs font-semibold py-2 px-3.5 rounded-[4px] transition-colors cursor-pointer"
                  type="button"
                >
                  Đăng ký học
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 px-4 bg-white rounded-[4px] border border-slate-200 text-center shadow-xs">
          <Search className="w-8 h-8 text-slate-400 mb-3" />
          <p className="text-slate-900 font-semibold text-sm">Không tìm thấy khóa học nào phù hợp</p>
          <p className="text-slate-500 text-xs mt-1">Vui lòng thử tìm kiếm bằng từ khóa khác</p>
        </div>
      )}
    </section>
  );
}
