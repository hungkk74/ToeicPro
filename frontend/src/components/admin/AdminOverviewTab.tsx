'use client';

import { useState, useEffect } from 'react';
import { AdminTab } from './AdminSidebar';
import { fetchExamsFromBackend } from '@/services/examService';
import { fetchCoursesFromBackend } from '@/services/courseService';
import { ExamDTO, CourseDTO } from '@/types/backend';
import { COURSES_ENABLED } from '@/config/features';
import AdminExamStatus from './AdminExamStatus';

interface AdminOverviewTabProps {
  onNavigateTab: (tab: AdminTab) => void;
}

const RECENT_EXAM_LIMIT = 5;

export default function AdminOverviewTab({ onNavigateTab }: AdminOverviewTabProps) {
  const [exams, setExams] = useState<ExamDTO[]>([]);
  const [courses, setCourses] = useState<CourseDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchExamsFromBackend(), COURSES_ENABLED ? fetchCoursesFromBackend() : Promise.resolve([])])
      .then(([examsData, coursesData]) => {
        setExams(examsData);
        setCourses(coursesData);
      })
      .finally(() => setLoading(false));
  }, []);

  const draftCount = exams.filter((e) => e.isPublished === false).length;
  const stats: { label: string; value: number; tab: AdminTab }[] = [
    { label: 'đề thi', value: exams.length, tab: 'exams' },
    { label: 'bản nháp', value: draftCount, tab: 'exams' },
    ...(COURSES_ENABLED ? [{ label: 'khóa học', value: courses.length, tab: 'courses' as AdminTab }] : []),
  ];

  return (
    <div className="adm-root">
      <header className="adm-header">
        <h1 className="adm-h1">Tổng quan</h1>
        <div className="adm-stats">
          {stats.map((s) => (
            <button key={s.label} type="button" onClick={() => onNavigateTab(s.tab)} className="text-left cursor-pointer group">
              <div className="adm-stat-num group-hover:text-blue-600 transition-colors">{loading ? '—' : s.value}</div>
              <div className="adm-stat-label">{s.label}</div>
            </button>
          ))}
        </div>
      </header>

      <section className="adm-section">
        <div className="adm-section-head">
          <h2 className="adm-h2">Đề thi mới nhất</h2>
          <button type="button" onClick={() => onNavigateTab('exams')} className="adm-lnk">
            Xem tất cả
          </button>
        </div>

        {loading ? (
          <p className="adm-empty">Đang tải danh sách đề thi...</p>
        ) : exams.length === 0 ? (
          <p className="adm-empty">
            Chưa có đề thi, hoặc ExamService chưa phản hồi. Kiểm tra gateway và các service rồi tải lại trang.
          </p>
        ) : (
          exams.slice(0, RECENT_EXAM_LIMIT).map((exam) => (
            <div key={exam.id} className="adm-row" style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 1.5fr) 120px' }}>
              <div className="min-w-0">
                <div className="adm-name truncate">{exam.title}</div>
                {exam.category && <div className="adm-desc">{exam.category}</div>}
              </div>
              <div className="adm-meta">
                {exam.totalQuestions} câu · {exam.durationMinutes} phút
              </div>
              <AdminExamStatus isPublished={exam.isPublished} />
            </div>
          ))
        )}
      </section>
    </div>
  );
}
