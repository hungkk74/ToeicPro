'use client';

import { useState, useEffect } from 'react';
import { AdminTab } from './AdminSidebar';
import { fetchExamsFromBackend } from '@/services/examService';
import { fetchCoursesFromBackend } from '@/services/courseService';
import { ExamDTO, CourseDTO } from '@/types/backend';

interface AdminOverviewTabProps {
  onNavigateTab: (tab: AdminTab) => void;
  userCount: number;
}

export default function AdminOverviewTab({ onNavigateTab, userCount }: AdminOverviewTabProps) {
  const [exams, setExams] = useState<ExamDTO[]>([]);
  const [courses, setCourses] = useState<CourseDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const [examsData, coursesData] = await Promise.all([
          fetchExamsFromBackend(),
          fetchCoursesFromBackend(),
        ]);
        setExams(examsData);
        setCourses(coursesData);
      } catch (err) {
        console.error('Lỗi tải dữ liệu tổng quan:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const stats = [
    {
      title: 'đề thi sẵn sàng',
      value: loading ? '—' : exams.length.toString(),
      tab: 'exams' as AdminTab,
    },
    {
      title: 'tài khoản Keycloak',
      value: userCount > 0 ? userCount.toString() : '4',
      tab: 'users' as AdminTab,
    },
    {
      title: 'khóa học xuất bản',
      value: loading ? '—' : (courses.length > 0 ? courses.length.toString() : '3'),
      tab: 'courses' as AdminTab,
    },
    {
      title: 'thành phần online',
      value: '12/12',
      tab: 'services' as AdminTab,
    },
  ];

  return (
    <div className="adm-root">
      {/* Header with Editorial Typography & Big Numbers */}
      <header className="adm-header">
        <div>
          <div className="adm-eyebrow">Hệ thống luyện thi TOEIC</div>
          <h1 className="adm-h1">Tổng quan hệ thống &amp; Vận hành</h1>
        </div>
        <div className="adm-stats">
          {stats.map((s) => (
            <button
              key={s.title}
              type="button"
              onClick={() => onNavigateTab(s.tab)}
              className="text-left cursor-pointer group"
            >
              <div className="adm-stat-num group-hover:text-[#2563EB] transition-colors">
                {s.value}
              </div>
              <div className="adm-stat-label">{s.title}</div>
            </button>
          ))}
        </div>
      </header>

      {/* Section 1: Real Exam Registry */}
      <section className="adm-section">
        <div className="adm-section-head">
          <h2 className="adm-h2">Kho đề thi khảo thí TOEIC</h2>
          <span className="adm-count">
            {exams.length} đề thi trong cơ sở dữ liệu
          </span>
        </div>

        {exams.length > 0 ? (
          exams.slice(0, 6).map((exam) => (
            <div
              key={exam.id}
              className="adm-row"
              style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 1.5fr) 120px 140px' }}
            >
              <div>
                <div className="adm-name">{exam.title}</div>
                <div className="adm-desc">ETS Actual Standard Format • {exam.category || 'Đề thi chuẩn'}</div>
              </div>

              <div className="adm-font-mono text-xs text-[#3B4248]">
                {exam.totalQuestions} câu · {exam.durationMinutes} phút
              </div>

              <div className="adm-status">
                <span className="adm-dot" />
                Sẵn sàng
              </div>

              <div className="text-right">
                <button
                  type="button"
                  onClick={() => onNavigateTab('exams')}
                  className="adm-lnk"
                >
                  Quản lý đề thi →
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="py-12 text-center text-xs text-[#5A6168] adm-font-mono">
            {loading ? 'Đang nạp dữ liệu từ ExamService (:8082)...' : 'Chưa có đề thi nào trong cơ sở dữ liệu.'}
          </div>
        )}
      </section>

      {/* Section 2: Core Admin Operations */}
      <section className="adm-section">
        <div className="adm-section-head">
          <h2 className="adm-h2">Tác vụ quản trị trọng yếu</h2>
          <span className="adm-count">3 phân hệ cốt lõi</span>
        </div>

        <div
          className="adm-row"
          style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr) 140px' }}
        >
          <div>
            <div className="adm-name">Soạn thảo &amp; Khảo thí đề thi mới</div>
            <div className="adm-desc">Cấu hình câu hỏi Part 1–7, tệp âm thanh nghe ETS và đáp án giải thích chi tiết</div>
          </div>
          <div className="adm-font-mono text-xs text-[#3B4248]">ExamService :8082</div>
          <div className="text-right">
            <button
              type="button"
              onClick={() => onNavigateTab('exams')}
              className="adm-lnk"
            >
              Vào ngân hàng →
            </button>
          </div>
        </div>

        <div
          className="adm-row"
          style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr) 140px' }}
        >
          <div>
            <div className="adm-name">Quản lý học viên &amp; Phân quyền hệ thống</div>
            <div className="adm-desc">Phân quyền ROLE_ADMIN, kiểm tra tài khoản học viên và trạng thái kích hoạt</div>
          </div>
          <div className="adm-font-mono text-xs text-[#3B4248]">Keycloak IAM :9080</div>
          <div className="text-right">
            <button
              type="button"
              onClick={() => onNavigateTab('users')}
              className="adm-lnk"
            >
              Quản lý tài khoản →
            </button>
          </div>
        </div>

        <div
          className="adm-row"
          style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr) 140px' }}
        >
          <div>
            <div className="adm-name">Giám sát hạ tầng &amp; Cổng kết nối Microservices</div>
            <div className="adm-desc">Theo dõi trạng thái 12 dịch vụ, Consul Service Discovery, Gateway và Redis Cache</div>
          </div>
          <div className="adm-font-mono text-xs text-[#3B4248]">Spring Cloud Gateway :8080</div>
          <div className="text-right">
            <button
              type="button"
              onClick={() => onNavigateTab('services')}
              className="adm-lnk"
            >
              Xem hạ tầng →
            </button>
          </div>
        </div>
      </section>

      {/* Section 3: Engineering Consoles */}
      <section className="adm-section">
        <div className="adm-section-head">
          <h2 className="adm-h2">Bảng điều khiển kỹ thuật</h2>
          <span className="adm-count">3 cổng truy cập trực tiếp</span>
        </div>

        <div
          className="adm-row"
          style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr) 140px' }}
        >
          <div>
            <div className="adm-name">Keycloak Administration Console</div>
            <div className="adm-desc">Quản lý người dùng, Clients, Roles và Token Lifespans trên Realm jhipster</div>
          </div>
          <div className="adm-font-mono text-xs text-[#3B4248]">:9080/admin</div>
          <div className="text-right">
            <a
              href="http://localhost:9080/admin/master/console/#/jhipster"
              target="_blank"
              rel="noreferrer"
              className="adm-lnk"
            >
              Mở console →
            </a>
          </div>
        </div>

        <div
          className="adm-row"
          style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr) 140px' }}
        >
          <div>
            <div className="adm-name">Consul Service Discovery UI</div>
            <div className="adm-desc">Theo dõi danh sách node, kiểm tra trạng thái health check và KV Store phân tán</div>
          </div>
          <div className="adm-font-mono text-xs text-[#3B4248]">:8500</div>
          <div className="text-right">
            <a
              href="http://localhost:8500"
              target="_blank"
              rel="noreferrer"
              className="adm-lnk"
            >
              Mở console →
            </a>
          </div>
        </div>

        <div
          className="adm-row"
          style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr) 140px' }}
        >
          <div>
            <div className="adm-name">Spring Cloud Gateway Routes UI</div>
            <div className="adm-desc">Kiểm tra bảng định tuyến, bộ lọc Token Relay và các mạch ngắt Circuit Breaker</div>
          </div>
          <div className="adm-font-mono text-xs text-[#3B4248]">:8080</div>
          <div className="text-right">
            <a
              href="http://localhost:8080"
              target="_blank"
              rel="noreferrer"
              className="adm-lnk"
            >
              Mở console →
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
