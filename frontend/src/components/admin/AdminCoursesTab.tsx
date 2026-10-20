'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw, ExternalLink } from 'lucide-react';
import { fetchCoursesFromBackend } from '@/services/courseService';
import { CourseDTO } from '@/types/backend';

export default function AdminCoursesTab() {
  const [courses, setCourses] = useState<CourseDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const data = await fetchCoursesFromBackend();
      setCourses(data);
    } catch (err) {
      console.error('Lỗi tải danh sách khóa học:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const fallbackCourses = [
    {
      id: 1,
      title: 'Lộ trình cấp tốc TOEIC 550+ (Nền tảng)',
      description: 'Củng cố ngữ pháp cốt lõi Part 5 & 6, 600 từ vựng và phản xạ nghe Part 1 & 2.',
      price: 1490000,
      level: '550 – 650',
    },
    {
      id: 2,
      title: 'Chiến thuật bứt phá điểm số TOEIC 750+',
      description: 'Làm chủ bẫy đề nghe Part 3 & 4 đa ngữ điệu, rèn kỹ thuật đọc quét văn bản Part 7.',
      price: 1990000,
      level: '750 – 850',
    },
    {
      id: 3,
      title: 'Chinh phục tuyệt đối TOEIC 900+ Master',
      description: 'Tối ưu tốc độ giải đề ETS, làm chủ từ vựng học thuật và phản xạ đọc hiểu chuyên sâu.',
      price: 2490000,
      level: '900 – 990',
    },
  ];

  const displayedCourses = courses.length > 0
    ? courses.map((c) => ({
        id: c.id,
        title: c.title,
        description: c.description || 'Chương trình đào tạo và luyện đề chuẩn ETS',
        price: c.price || 0,
        level: 'Chuẩn ETS',
      }))
    : fallbackCourses;

  return (
    <div className="adm-root">
      {/* Editorial Header */}
      <header className="adm-header">
        <div>
          <div className="adm-eyebrow">CHƯƠNG TRÌNH ĐÀO TẠO &amp; HỌC LIỆU</div>
          <h1 className="adm-h1">Quản lý khóa học TOEIC</h1>
        </div>
        <div className="adm-stats">
          <div>
            <div className="adm-stat-num">{loading ? '—' : displayedCourses.length}</div>
            <div className="adm-stat-label">khóa học xuất bản</div>
          </div>
          <div>
            <div className="adm-stat-num">3</div>
            <div className="adm-stat-label">lộ trình mục tiêu</div>
          </div>
          <div>
            <div className="adm-stat-num">:8083</div>
            <div className="adm-stat-label">CourseService</div>
          </div>
        </div>
      </header>

      {/* Toolbar / Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-6 border-b border-[#D5D9D2]">
        <div className="text-xs adm-font-mono text-[#5A6168]">
          Đồng bộ với cơ sở dữ liệu CourseService qua API Gateway (:8080)
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadCourses}
            disabled={loading}
            className="adm-btn"
            title="Đồng bộ lại danh sách khóa học"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <Link
            href="/khoa-hoc"
            target="_blank"
            className="adm-btn adm-btn-primary"
          >
            <span>Trang học viên</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Section: Courses Registry */}
      <section className="adm-section mt-8">
        <div className="adm-section-head">
          <h2 className="adm-h2">Danh mục chương trình đào tạo</h2>
          <span className="adm-count">
            {displayedCourses.length} khóa học
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-[#5A6168] adm-font-mono">
            Đang nạp dữ liệu từ CourseService (:8083)...
          </div>
        ) : (
          displayedCourses.map((c) => (
            <div
              key={c.id}
              className="adm-row"
              style={{ gridTemplateColumns: 'minmax(0, 3fr) 140px 140px 100px 140px' }}
            >
              <div>
                <div className="adm-name">{c.title}</div>
                <div className="adm-desc">{c.description}</div>
              </div>

              <div className="adm-font-mono text-xs text-[#3B4248]">
                Mục tiêu: <span className="font-semibold text-[#14171A]">{c.level}</span>
              </div>

              <div className="adm-font-mono text-xs font-semibold text-[#14171A]">
                {c.price > 0
                  ? `${new Intl.NumberFormat('vi-VN').format(c.price)} đ`
                  : 'Miễn phí'}
              </div>

              <div className="adm-status">
                <span className="adm-dot" />
                Xuất bản
              </div>

              <div className="text-right">
                <Link
                  href="/khoa-hoc"
                  target="_blank"
                  className="adm-lnk"
                >
                  Xem khóa học →
                </Link>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
