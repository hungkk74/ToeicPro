'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Plus } from 'lucide-react';
import { deleteExamInBackend, fetchExamsFromBackend, setExamVipOnlyInBackend } from '@/services/examService';
import { ExamDTO } from '@/types/backend';
import { AdminExamDetailModal } from './AdminExamDetailModal';
import AdminExamStatus from './AdminExamStatus';
import AdminNotice, { Notice } from './AdminNotice';

export default function AdminExamsTab() {
  const [exams, setExams] = useState<ExamDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExam, setSelectedExam] = useState<ExamDTO | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    fetchExamsFromBackend()
      .then(setExams)
      .finally(() => setLoading(false));
  }, []);

  const handleDeleteExam = async (exam: ExamDTO) => {
    if (!window.confirm(`Xoá đề thi "${exam.title}"? Hành động này không thể hoàn tác.`)) return;
    try {
      await deleteExamInBackend(exam.id);
      setExams((prev) => prev.filter((e) => e.id !== exam.id));
      setNotice({ type: 'success', text: `Đã xoá đề thi "${exam.title}".` });
    } catch (error) {
      setNotice({
        type: 'error',
        text: `Không xoá được đề thi: ${error instanceof Error ? error.message : 'lỗi không xác định'}. Kiểm tra lại quyền Admin và kết nối tới ExamService.`,
      });
    }
  };

  const handleToggleVip = async (exam: ExamDTO) => {
    const next = !exam.isVipOnly;
    try {
      await setExamVipOnlyInBackend(exam.id, next);
      setExams((prev) => prev.map((e) => (e.id === exam.id ? { ...e, isVipOnly: next } : e)));
      setNotice({ type: 'success', text: next ? `Đề "${exam.title}" chỉ còn dành cho VIP.` : `Đề "${exam.title}" đã mở cho mọi học viên.` });
    } catch (error) {
      setNotice({ type: 'error', text: `Không đổi được chế độ VIP: ${error instanceof Error ? error.message : 'lỗi không xác định'}.` });
    }
  };

  const query = searchQuery.trim().toLowerCase();
  const filteredExams = query
    ? exams.filter((e) => e.title.toLowerCase().includes(query) || e.category?.toLowerCase().includes(query))
    : exams;
  const publishedCount = exams.filter((e) => e.isPublished !== false).length;

  return (
    <div className="adm-root">
      <header className="adm-header">
        <h1 className="adm-h1">Đề thi</h1>
        <div className="adm-stats">
          <div>
            <div className="adm-stat-num">{loading ? '—' : exams.length}</div>
            <div className="adm-stat-label">tổng số đề</div>
          </div>
          <div>
            <div className="adm-stat-num">{loading ? '—' : publishedCount}</div>
            <div className="adm-stat-label">đang công khai</div>
          </div>
        </div>
      </header>

      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Lọc đề thi"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Lọc theo tên đề hoặc phân loại..."
            className="adm-input pl-9 w-full"
          />
        </div>
        <button type="button" disabled className="adm-btn adm-btn-primary" title="Nhập bộ đề mới chưa có trên giao diện">
          <Plus className="w-4 h-4" />
          <span>Thêm đề thi · Sắp có</span>
        </button>
      </div>

      {notice && <AdminNotice notice={notice} onDismiss={() => setNotice(null)} />}

      <section className="adm-section">
        <div className="adm-section-head">
          <h2 className="adm-h2">Danh sách đề thi</h2>
          <span className="adm-count">{filteredExams.length} đề</span>
        </div>

        {loading ? (
          <p className="adm-empty">Đang tải danh sách đề thi...</p>
        ) : exams.length === 0 ? (
          <p className="adm-empty">Chưa có đề thi, hoặc ExamService chưa phản hồi. Kiểm tra các service rồi tải lại trang.</p>
        ) : filteredExams.length === 0 ? (
          <p className="adm-empty">Không có đề nào khớp “{searchQuery}”. Thử từ khoá khác.</p>
        ) : (
          filteredExams.map((exam) => (
            <div key={exam.id} className="adm-row" style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 1.4fr) 110px 270px' }}>
              <div className="min-w-0">
                <div className="adm-name truncate">{exam.title}</div>
                <div className="adm-desc">
                  {[exam.code, exam.category, exam.createdAt && new Date(exam.createdAt).getFullYear(), exam.isVipOnly && 'VIP'].filter(Boolean).join(' · ')}
                </div>
              </div>
              <div className="adm-meta">
                {exam.totalQuestions} câu · {exam.durationMinutes} phút
              </div>
              <AdminExamStatus isPublished={exam.isPublished} />
              <div className="flex items-center justify-end gap-4">
                <button type="button" onClick={() => setSelectedExam(exam)} className="adm-lnk">
                  Cấu trúc
                </button>
                <button type="button" onClick={() => handleToggleVip(exam)} className="adm-lnk">
                  {exam.isVipOnly ? 'Bỏ VIP' : 'Đặt VIP'}
                </button>
                <Link href={`/exam/${exam.id}`} target="_blank" className="adm-lnk">
                  Thi thử
                </Link>
                <button type="button" onClick={() => handleDeleteExam(exam)} className="adm-lnk adm-lnk-danger">
                  Xoá
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      {selectedExam && <AdminExamDetailModal exam={selectedExam} onClose={() => setSelectedExam(null)} />}
    </div>
  );
}
