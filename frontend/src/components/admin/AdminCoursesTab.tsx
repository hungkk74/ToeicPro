'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw, ExternalLink } from 'lucide-react';
import { fetchCoursesFromBackend } from '@/services/courseService';
import { CourseDTO } from '@/types/backend';

const priceFormatter = new Intl.NumberFormat('vi-VN');

export default function AdminCoursesTab() {
  const [courses, setCourses] = useState<CourseDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCourses = () => {
    setLoading(true);
    fetchCoursesFromBackend()
      .then(setCourses)
      .finally(() => setLoading(false));
  };

  useEffect(loadCourses, []);

  return (
    <div className="adm-root">
      <header className="adm-header">
        <h1 className="adm-h1">Khóa học</h1>
        <div className="adm-stats">
          <div>
            <div className="adm-stat-num">{loading ? '—' : courses.length}</div>
            <div className="adm-stat-label">khóa học</div>
          </div>
        </div>
      </header>

      <div className="mt-6 flex items-center justify-end gap-2">
        <button type="button" onClick={loadCourses} disabled={loading} className="adm-btn" title="Tải lại danh sách khóa học">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Tải lại</span>
        </button>
        <Link href="/khoa-hoc" target="_blank" className="adm-btn">
          <span>Xem trang học viên</span>
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      <section className="adm-section">
        <div className="adm-section-head">
          <h2 className="adm-h2">Danh sách khóa học</h2>
          <span className="adm-count">{courses.length} khóa học</span>
        </div>

        {loading ? (
          <p className="adm-empty">Đang tải danh sách khóa học...</p>
        ) : courses.length === 0 ? (
          <p className="adm-empty">Chưa có khóa học, hoặc CourseService chưa phản hồi. Kiểm tra service rồi bấm “Tải lại”.</p>
        ) : (
          courses.map((c) => (
            <div key={c.id} className="adm-row" style={{ gridTemplateColumns: 'minmax(0, 3fr) 140px' }}>
              <div className="min-w-0">
                <div className="adm-name">{c.title}</div>
                {c.description && <div className="adm-desc line-clamp-2">{c.description}</div>}
              </div>
              <div className="adm-meta font-semibold text-slate-900 text-right">
                {c.price ? `${priceFormatter.format(c.price)} đ` : 'Miễn phí'}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
