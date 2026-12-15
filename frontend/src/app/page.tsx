import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HomeHero from '@/components/home/HomeHero';
import ExamListPage from '@/components/home/ExamListPage';
import { fetchExamsFromBackend } from '@/services/examService';
import { ExamItem } from '@/types/examList';
import type { ExamMetaMap } from '@/hooks/useLatestResult';

export const revalidate = 60; // ISR cache for 60 seconds

const CATEGORY_MAP: Record<string, ExamItem['category']> = {
  FULL_TEST: 'full',
  MINI_TEST: 'mini',
  PRACTICE_PART: 'reading',
  READING: 'reading',
  LISTENING: 'listening',
};

export default async function HomePage() {
  const backendExams = await fetchExamsFromBackend();

  const examCards: ExamItem[] =
    backendExams && backendExams.length > 0
      ? backendExams.map((e, idx) => {
        const cat = (e.category && CATEGORY_MAP[e.category]) || (e.title?.toLowerCase().includes('reading') ? 'reading' : 'full');
        const isReading = cat === 'reading';
        const isListening = cat === 'listening';
        const titleLower = e.title?.toLowerCase() || '';

        let examSource = 'ETS Authentic';
        if (titleLower.includes('economy')) examSource = 'Economy';
        else if (titleLower.includes('hackers')) examSource = 'Hackers';
        else if (titleLower.includes('2023')) examSource = 'ETS Authentic 2023';

        let examTargetScore = '750+';
        if (titleLower.includes('550')) examTargetScore = '550+';
        else if (titleLower.includes('850')) examTargetScore = '850+';
        else if (titleLower.includes('900')) examTargetScore = '900+';

        return {
          id: String(e.id),
          title: e.title || `ToeicPro Practice Exam ${e.id}`,
          description: `Đề thi chính thức đồng bộ từ ExamService. Gồm ${e.totalQuestions || (isReading ? 100 : 200)} câu hỏi trắc nghiệm chuẩn format ETS.`,
          tag1: e.title?.includes('2023') ? 'ETS 2023' : e.title?.includes('2024') ? 'ETS 2024' : 'ETS 2026',
          tag1Type: 'standard' as const,
          tag2: e.code || `Đề #${e.id}`,
          tag2Type: 'normal' as const,
          durationMinutes: e.durationMinutes || (isReading ? 75 : 120),
          totalQuestions: e.totalQuestions || (isReading ? 100 : 200),
          takenCount: (idx + 1) * 1240,
          averageScore: 680,
          category: cat,
          source: examSource,
          targetScore: examTargetScore,
          status: 'untaken' as const,
            vipOnly: e.isVipOnly === true,
          audioAccents: isReading ? 'Bài thi Đọc' : 'Audio: 4 Giọng đọc',
          listeningQuestions: isReading ? 0 : 100,
          readingQuestions: isListening ? 0 : (e.totalQuestions || 100),
        };
      })
      : [];

  const examMeta: ExamMetaMap = Object.fromEntries(
    backendExams.map((e) => [e.id, { category: e.category, totalQuestions: e.totalQuestions }]),
  );

  return (
    <div className="bg-white text-slate-900 antialiased min-h-screen flex flex-col selection:bg-blue-100 selection:text-blue-950 font-sans">
      <Navbar />

      <main className="w-full flex-1">
        {/* Hero Section */}
        <HomeHero examMeta={examMeta} />

        {/* Danh Sách Đề Thi Thử TOEIC Section */}
        <section className="bg-white py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-6">
            <ExamListPage initialExams={examCards} preview />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
