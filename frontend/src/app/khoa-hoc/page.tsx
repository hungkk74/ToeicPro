import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CourseCatalog from '@/components/home/CourseCatalog';
import CourseCarousel from '@/components/course/CourseCarousel';
import { fetchCoursesFromBackend } from '@/services/courseService';
import { CourseItem } from '@/constants/mockCourses';
import TargetScoreForm from '@/components/course/TargetScoreForm';
import Link from 'next/link';
import { COURSES_ENABLED } from '@/config/features';

function CoursesComingSoon() {
  return (
    <div className="bg-slate-50 text-slate-900 antialiased min-h-screen flex flex-col">
      <Navbar />
      <main className="w-full py-24 flex-1">
        <div className="max-w-xl mx-auto px-6 text-center">
          <span className="inline-flex text-xs font-medium text-slate-600 bg-slate-100 border border-slate-200 rounded-md px-2 py-0.5">
            Sắp ra mắt
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">Khóa học đang được hoàn thiện</h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Tính năng khóa học chưa được triển khai và sẽ phát hành trong thời gian tới. Trong lúc chờ, bạn có thể luyện đề thi thử TOEIC.
          </p>
          <Link
            href="/de-thi"
            className="mt-8 inline-flex bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors"
          >
            Luyện đề thi thử
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export const revalidate = 60;

export default async function CoursesPage() {
  if (!COURSES_ENABLED) return <CoursesComingSoon />;

  const backendCourses = await fetchCoursesFromBackend();
  const courses: CourseItem[] =
    backendCourses && backendCourses.length > 0
      ? backendCourses.map((c) => ({
          id: c.id,
          tag: 'TOEIC Pro Master',
          tagClass: 'bg-blue-50 text-blue-700',
          title: c.title,
          desc: c.description || 'Khóa học ôn luyện TOEIC chuẩn format quốc tế.',
          lessons: '36 bài giảng video',
          tests: '10 bài test thực hành',
          price: c.price ? `${Math.round(c.price).toLocaleString('vi-VN')}₫` : '1.890.000₫',
          originalPrice: '2.500.000₫',
        }))
      : [];

  return (
    <div className="bg-slate-50 font-body-default text-slate-800 antialiased min-h-screen flex flex-col selection:bg-blue-100 selection:text-blue-700">
      <Navbar />

      <main className="w-full py-16 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Hero Banner Carousel */}
          <CourseCarousel />

          <div id="target-score-section">
            <TargetScoreForm />
          </div>

          {courses.length > 0 ? (
            <div id="course-catalog-section" className="pt-6">
              <CourseCatalog courses={courses} />
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl shadow-sm border border-slate-200 mt-6">
              <p className="text-slate-500">Hiện tại chưa có khóa học nào. Vui lòng quay lại sau!</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
