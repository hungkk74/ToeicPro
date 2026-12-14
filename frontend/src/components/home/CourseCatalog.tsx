'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ChevronRight, ClipboardList, Loader2, PlayCircle, Search } from 'lucide-react';
import LoginModal from '@/components/account/LoginModal';
import { getStoredToken } from '@/lib/api-client';
import { paymentErrorMessage, startCheckout } from '@/services/paymentService';
import { CourseItem } from '@/types/course';

interface CourseCatalogProps {
  courses: CourseItem[];
  /** Home page teaser: first courses only, no search or tabs, links to the catalogue. */
  preview?: boolean;
}

const CATEGORY_TABS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'Nền tảng 500–650+', label: 'Nền tảng' },
  { key: 'Bứt phá 750–850+', label: 'Bứt phá' },
  { key: 'Luyện đề 30 ngày', label: 'Luyện đề' },
  { key: 'TOEIC Pro Master', label: 'Chuyên sâu' },
];
const PREVIEW_COUNT = 3;

export default function CourseCatalog({ courses, preview = false }: CourseCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [buyingId, setBuyingId] = useState<number | null>(null);
  const [loginForCourse, setLoginForCourse] = useState<number | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const buyCourse = async (courseId: number) => {
    setCheckoutError(null);
    if (!getStoredToken()) {
      setLoginForCourse(courseId);
      return;
    }
    setBuyingId(courseId);
    try {
      const { paymentUrl } = await startCheckout({ courseId });
      window.location.assign(paymentUrl);
    } catch (err) {
      setCheckoutError(paymentErrorMessage(err));
      setBuyingId(null);
    }
  };

  const filteredCourses = useMemo(() => {
    if (preview) return courses.slice(0, PREVIEW_COUNT);
    const query = searchQuery.toLowerCase();
    return courses.filter(
      (c) =>
        (activeCategory === 'all' || c.tag === activeCategory) &&
        (!query || c.title.toLowerCase().includes(query) || c.desc.toLowerCase().includes(query)),
    );
  }, [courses, searchQuery, activeCategory, preview]);

  return (
    <section id="courses" className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-[28px] font-bold leading-9 tracking-tight text-slate-900">Khóa học TOEIC</h2>
          <p className="mt-1.5 text-[15px] text-slate-600">
            Bài giảng video và bài tập theo từng dạng câu hỏi, đi kèm đề luyện.
          </p>
        </div>

        {preview ? (
          <Link
            href="/khoa-hoc"
            className="inline-flex shrink-0 items-center gap-1 rounded text-sm font-semibold text-blue-700 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Xem tất cả khóa học
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        ) : (
          <div className="relative w-full shrink-0 md:w-80">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Tìm khóa học"
              placeholder="Tìm theo tên khóa học"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        )}
      </div>

      {!preview && (
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div role="group" aria-label="Nhóm khóa học" className="flex flex-wrap gap-1">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveCategory(tab.key)}
                  className={`h-9 rounded-lg px-3 text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isActive ? 'bg-blue-50 font-semibold text-blue-800' : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span aria-live="polite" className="text-sm text-slate-500">
            <strong className="font-semibold text-slate-900 tabular-nums">{filteredCourses.length}</strong> khóa học
          </span>
        </div>
      )}

      {checkoutError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {checkoutError}
        </p>
      )}

      {filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <article
              key={course.id}
              className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
            >
              <h3 className="line-clamp-2 text-[17px] font-semibold leading-snug text-slate-900">{course.title}</h3>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{course.desc}</p>

              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <PlayCircle aria-hidden="true" className="h-4 w-4 text-slate-400" />
                  {course.lessons}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ClipboardList aria-hidden="true" className="h-4 w-4 text-slate-400" />
                  {course.tests}
                </span>
              </div>

              <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-lg font-bold text-slate-900 tabular-nums">{course.price}</span>
                  <s className="text-sm text-slate-400 tabular-nums">{course.originalPrice}</s>
                </p>
                <button
                  type="button"
                  onClick={() => buyCourse(Number(course.id))}
                  disabled={buyingId !== null}
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-blue-50 px-4 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100 hover:text-blue-800 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {buyingId === Number(course.id) && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                  {buyingId === Number(course.id) ? 'Đang chuyển tới VNPay…' : 'Đăng ký học'}
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 px-6 py-14 text-center">
          <h3 className="text-base font-semibold text-slate-900">Không có khóa học nào khớp</h3>
          <p className="mt-1 text-sm text-slate-600">Thử từ khóa khác hoặc chọn nhóm &ldquo;Tất cả&rdquo;.</p>
        </div>
      )}

      <LoginModal
        isOpen={loginForCourse !== null}
        onClose={() => setLoginForCourse(null)}
        onLoginSuccess={() => {
          const courseId = loginForCourse;
          setLoginForCourse(null);
          if (courseId !== null) void buyCourse(courseId);
        }}
      />
    </section>
  );
}
