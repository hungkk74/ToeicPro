import { ApiError, fetchApi, getStoredToken, PUBLIC_LIST_CACHE } from '@/lib/api-client';
import {
  ExamDTO,
  ExamTakeDTO,
  ExamSubmissionDTO,
  ExamResultDTO,
  ExamReviewDTO,
} from '@/types/backend';

/**
 * Lấy danh sách đề thi từ examservice qua Gateway (/api/exams)
 */
export async function fetchExamsFromBackend(): Promise<ExamDTO[]> {
  try {
    const data = await fetchApi<ExamDTO[]>('/api/exams?page=0&size=50&sort=createdAt,desc', { skipAuth: true, ...PUBLIC_LIST_CACHE });
    if (Array.isArray(data) && data.length > 0) {
      return data;
    }
  } catch (err) {
    console.warn('Backend /api/exams unavailable or empty:', err);
  }
  return [];
}

/**
 * Tải đề thi đầy đủ câu hỏi để làm bài (/api/exams/:id/take)
 */
export async function fetchExamForTakingFromBackend(id: string | number): Promise<ExamTakeDTO | 'vip-required' | null> {
  const url = `/api/exams/${id}/take`;
  try {
    let data: ExamTakeDTO;
    try {
      // Anonymous first: free exams stay playable by guests and never depend on a possibly stale token.
      data = await fetchApi<ExamTakeDTO>(url, { skipAuth: true });
    } catch (err) {
      if (!(err instanceof ApiError) || (err.status !== 401 && err.status !== 403)) throw err;
      if (!getStoredToken()) return 'vip-required';
      data = await fetchApi<ExamTakeDTO>(url);
    }
    if (data && data.parts && data.parts.length > 0) {
      return data;
    }
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) return 'vip-required';
    console.warn(`Backend /api/exams/${id}/take error:`, err);
  }
  return null;
}

/**
 * Khởi tạo lượt thi ExamAttempt trong DB (/api/exam-attempts)
 */
export async function createExamAttemptInBackend(
  examId: number,
  token?: string
): Promise<{ id: number } | null> {
  try {
    const res = await fetchApi<{ id: number }>(
      '/api/exam-attempts',
      {
        method: 'POST',
        body: JSON.stringify({ exam: { id: examId } }),
      },
      token
    );
    return res;
  } catch (err) {
    console.warn('Backend /api/exam-attempts initialization skipped (offline/guest mode):', err);
    return null;
  }
}

/**
 * Nộp bài thi và chấm điểm chuẩn ETS qua ToeicScoreConverter (/api/exam-attempts/:id/submit)
 */
export async function submitExamAttemptToBackend(
  attemptId: number,
  submission: ExamSubmissionDTO,
  token?: string
): Promise<ExamResultDTO> {
  return await fetchApi<ExamResultDTO>(
    `/api/exam-attempts/${attemptId}/submit`,
    {
      method: 'POST',
      body: JSON.stringify(submission),
    },
    token
  );
}

/**
 * Lấy chi tiết bài thi đã chấm và giải thích từng câu (/api/exam-attempts/:id/review)
 */
export async function fetchExamReviewFromBackend(
  attemptId: number,
  token?: string
): Promise<ExamReviewDTO | null> {
  try {
    return await fetchApi<ExamReviewDTO>(`/api/exam-attempts/${attemptId}/review`, {}, token);
  } catch (err) {
    console.warn(`Backend /api/exam-attempts/${attemptId}/review unavailable:`, err);
    return null;
  }
}

export interface MyExamHistoryItem {
  attemptId: number;
  examId: number;
  examTitle: string;
  listeningScore?: number;
  readingScore?: number;
  totalScore: number;
  correctAnswers?: number;
  wrongAnswers?: number;
  skippedAnswers?: number;
  timeSpentSeconds?: number;
  startedAt?: string;
  completedAt: string;
}

let myExamHistoryRequest: Promise<MyExamHistoryItem[]> | null = null;

/**
 * Lịch sử bài đã nộp của tài khoản đang đăng nhập, mới nhất trước (/api/exam-attempts/my-history).
 * Ném lỗi khi backend lỗi; các lần gọi trùng thời điểm dùng chung một request.
 */
export function requestMyExamHistory(): Promise<MyExamHistoryItem[]> {
  if (!myExamHistoryRequest) {
    myExamHistoryRequest = fetchApi<MyExamHistoryItem[]>('/api/exam-attempts/my-history')
      .then((data) => (Array.isArray(data) ? data : []))
      .finally(() => {
        myExamHistoryRequest = null;
      });
  }
  return myExamHistoryRequest;
}

/**
 * Lấy lịch sử làm bài và điểm số của tài khoản đang đăng nhập (/api/exam-attempts/my-history)
 */
export async function fetchMyExamHistory(): Promise<MyExamHistoryItem[]> {
  try {
    return await requestMyExamHistory();
  } catch {
    // Chưa đăng nhập hoặc offline
    return [];
  }
}

/**
 * Hủy bỏ phiên thi đang làm dở khi người dùng chọn thoát không lưu (/api/exam-attempts/:id/cancel)
 */
export async function cancelExamAttemptInBackend(attemptId: number, token?: string): Promise<void> {
  try {
    await fetchApi(`/api/exam-attempts/${attemptId}/cancel`, { method: 'DELETE' }, token);
  } catch (err) {
    console.warn(`Failed to cancel exam attempt #${attemptId}:`, err);
  }
}

/**
 * Xoá đề thi khỏi hệ thống backend (/api/exams/:id)
 */
export async function deleteExamInBackend(id: number, token?: string): Promise<void> {
  await fetchApi(`/api/exams/${id}`, { method: 'DELETE' }, token);
}

/** Admin: marks an exam as VIP-only (or open to everyone). */
export async function setExamVipOnlyInBackend(id: number, isVipOnly: boolean): Promise<void> {
  await fetchApi(`/api/exams/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/merge-patch+json' },
    body: JSON.stringify({ id, isVipOnly }),
  });
}
