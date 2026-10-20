'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Plus, Trash2, Eye } from 'lucide-react';
import { deleteExamInBackend, fetchExamsFromBackend } from '@/services/examService';
import { ExamAdminItem } from '@/constants/mockAdminExams';
import { AdminExamDetailModal } from '@/components/admin/AdminExamDetailModal';

export default function AdminExamsTab() {
  const [exams, setExams] = useState<ExamAdminItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExamForModal, setSelectedExamForModal] = useState<ExamAdminItem | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await fetchExamsFromBackend();
        const mapped: ExamAdminItem[] = data.map((d) => ({
          id: d.id,
          title: d.title,
          category: d.category || 'Chưa phân loại',
          year: d.createdAt ? new Date(d.createdAt).getFullYear().toString() : '2026',
          totalQuestions: d.totalQuestions,
          durationMinutes: d.durationMinutes,
          attemptsCount: 0,
          status: d.isPublished !== false ? 'published' : 'draft',
          partsDetail: d.parts
            ? d.parts.map((p) => ({ part: p.partNumber, name: p.name, questions: p.totalQuestions }))
            : [],
        }));
        setExams(mapped);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleDeleteExam = async (id: number, title: string) => {
    if (window.confirm(`Bạn có chắc chắn muốn xoá đề thi "${title}" không? Hành động này không thể hoàn tác.`)) {
      try {
        await deleteExamInBackend(id);
        setExams((prev) => prev.filter((exam) => exam.id !== id));
        alert('Đã xoá đề thi thành công trên hệ thống!');
      } catch (error: any) {
        console.error('Lỗi khi xoá đề thi:', error);
        alert(`Lỗi Backend khi xoá đề thi: ${error.message}\n(Có thể do rào cản khoá ngoại - đề thi đã có câu hỏi hoặc đã có người thi nên không thể xoá, hoặc bạn chưa đăng nhập tài khoản Admin).`);
      }
    }
  };

  const filteredExams = exams.filter((e) =>
    e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="adm-root">
      {/* Editorial Header */}
      <header className="adm-header">
        <div>
          <div className="adm-eyebrow">Hệ thống khảo thí TOEIC</div>
          <h1 className="adm-h1">Quản lý ngân hàng đề thi</h1>
        </div>
        <div className="adm-stats">
          <div>
            <div className="adm-stat-num">{loading ? '—' : exams.length}</div>
            <div className="adm-stat-label">tổng số đề thi</div>
          </div>
          <div>
            <div className="adm-stat-num">{loading ? '—' : exams.filter((e) => e.status === 'published').length}</div>
            <div className="adm-stat-label">đang công khai</div>
          </div>
          <div>
            <div className="adm-stat-num">200</div>
            <div className="adm-stat-label">câu hỏi / đề</div>
          </div>
        </div>
      </header>

      {/* Toolbar / Search & Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-6 border-b border-[#D5D9D2]">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-[#5A6168] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Lọc theo tên đề thi hoặc phân loại ETS..."
            className="adm-input pl-8 w-full"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => alert('Chức năng nhập bộ đề mới (Import Excel/Audio JSON) qua ExamService sẽ được hỗ trợ trong phiên bản tới!')}
            className="adm-btn adm-btn-primary"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm đề thi mới</span>
          </button>
        </div>
      </div>

      {/* Section: Exam Registry Table */}
      <section className="adm-section mt-8">
        <div className="adm-section-head">
          <h2 className="adm-h2">Danh mục đề thi tiêu chuẩn ETS</h2>
          <span className="adm-count">
            {filteredExams.length} đề thi hiển thị
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-[#5A6168] adm-font-mono">
            Đang nạp dữ liệu từ ExamService (:8082)...
          </div>
        ) : filteredExams.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#5A6168] adm-font-mono">
            Không tìm thấy đề thi phù hợp với từ khóa tìm kiếm.
          </div>
        ) : (
          filteredExams.map((exam) => (
            <div
              key={exam.id}
              className="adm-row"
              style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 1.5fr) 110px 100px 220px' }}
            >
              <div>
                <div className="adm-name">{exam.title}</div>
                <div className="adm-desc">
                  ETS Actual Format • {exam.category} • Khóa {exam.year}
                </div>
              </div>

              <div className="adm-font-mono text-xs text-[#3B4248]">
                {exam.totalQuestions} câu · {exam.durationMinutes} phút
              </div>

              <div>
                <span className="adm-font-mono text-xs text-[#5A6168]">
                  {exam.attemptsCount} lượt thi
                </span>
              </div>

              <div className="adm-status">
                <span className="adm-dot" />
                Công khai
              </div>

              <div className="flex items-center justify-end gap-3 text-right">
                <button
                  type="button"
                  onClick={() => setSelectedExamForModal(exam)}
                  className="adm-lnk inline-flex items-center gap-1"
                  title="Xem phân bố Part 1-7"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Cấu trúc</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteExam(exam.id, exam.title)}
                  className="adm-font-mono text-xs text-[#9E2A2B] hover:underline cursor-pointer inline-flex items-center gap-1"
                  title="Xoá đề thi"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xoá</span>
                </button>

                <Link
                  href={`/exam/${exam.id}`}
                  target="_blank"
                  className="adm-lnk"
                >
                  Thi thử →
                </Link>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Modal: Exam Details / Parts Breakdown */}
      {selectedExamForModal && (
        <AdminExamDetailModal
          exam={selectedExamForModal}
          onClose={() => setSelectedExamForModal(null)}
        />
      )}
    </div>
  );
}
