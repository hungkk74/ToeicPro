'use client';

import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, Search } from 'lucide-react';
import { ExamItem, FilterState } from '@/types/examList';

import { getCurrentUser } from '@/services/authService';
import { fetchMyExamHistory } from '@/services/examService';
import ExamCard from './ExamCard';

import FilterSection from './FilterSection';
import BackendUnavailableNotice from '@/components/common/BackendUnavailableNotice';

interface ExamListPageProps {
  initialExams: ExamItem[];
  /** Home page teaser: newest exams only, no filters, links to the full list. */
  preview?: boolean;
}

const DEFAULT_FILTER_STATE: FilterState = {
  category: 'all',
  source: 'all',
  targetScore: 'all',
  status: 'all',
  sortBy: 'recent',
  searchQuery: '',
};

function filtersFromSearch(search: string): FilterState {
  const params = new URLSearchParams(search);
  return {
    category: (params.get('category') as FilterState['category']) || DEFAULT_FILTER_STATE.category,
    source: params.get('source') || DEFAULT_FILTER_STATE.source,
    targetScore: params.get('targetScore') || DEFAULT_FILTER_STATE.targetScore,
    status: params.get('status') || DEFAULT_FILTER_STATE.status,
    sortBy: (params.get('sortBy') as FilterState['sortBy']) || DEFAULT_FILTER_STATE.sortBy,
    searchQuery: params.get('search') || DEFAULT_FILTER_STATE.searchQuery,
  };
}

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Reads the query string for ExamListPage. Kept in its own Suspense boundary: on the ISR prerender only this
 * renderless reader bails out to the client, so the exam list itself stays in the server HTML.
 * The layout effect applies the filters before paint, so a client-side navigation shows no unfiltered frame.
 */
function UrlQueryReader({ onQuery }: { onQuery: (query: string) => void }) {
  const query = useSearchParams().toString();
  useIsomorphicLayoutEffect(() => onQuery(query), [query, onQuery]);
  return null;
}

const PREVIEW_COUNT = 6;

export default function ExamListPage({ initialExams, preview = false }: ExamListPageProps) {
  // Mặc định ban đầu luôn là untaken (Vào thi) khi chưa đăng nhập
  const [exams, setExams] = useState<ExamItem[]>(() =>
    initialExams.map((e) => ({
      ...e,
      status: 'untaken' as const,
      userProgress: undefined,
      userScore: undefined,
    }))
  );
  const pathname = usePathname();

  // Server HTML (prerendered without a query string) starts from the default filters; UrlQueryReader then applies
  // the URL's filters. Until it has, the URL is the source of truth and must not be overwritten.
  const [filterState, setFilterState] = useState<FilterState>(DEFAULT_FILTER_STATE);
  const [urlFiltersApplied, setUrlFiltersApplied] = useState(false);
  const lastWrittenQuery = useRef<string | null>(null);

  const [searchInput, setSearchInput] = useState(filterState.searchQuery);

  const applyUrlQuery = useCallback((query: string) => {
    // Our own replaceState below echoes back through useSearchParams; only outside changes reset the filters.
    if (query === lastWrittenQuery.current) return;
    const fromUrl = filtersFromSearch(query);
    setFilterState(fromUrl);
    setSearchInput(fromUrl.searchQuery);
    setUrlFiltersApplied(true);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilterState((prev) => (prev.searchQuery === searchInput ? prev : { ...prev, searchQuery: searchInput }));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Filtering is client-side, so sync the URL without an RSC navigation (Next >= 14.1 keeps useSearchParams in sync).
  useEffect(() => {
    if (!urlFiltersApplied) return;
    const params = new URLSearchParams();

    const setOrDelete = (key: string, value: string, defaultVal: string) => {
      if (value !== defaultVal && value !== '') params.set(key, value);
      else params.delete(key);
    };

    setOrDelete('category', filterState.category, DEFAULT_FILTER_STATE.category);
    setOrDelete('source', filterState.source, DEFAULT_FILTER_STATE.source);
    setOrDelete('targetScore', filterState.targetScore, DEFAULT_FILTER_STATE.targetScore);
    setOrDelete('status', filterState.status, DEFAULT_FILTER_STATE.status);
    setOrDelete('sortBy', filterState.sortBy, DEFAULT_FILTER_STATE.sortBy);
    setOrDelete('search', filterState.searchQuery, DEFAULT_FILTER_STATE.searchQuery);

    const currentQuery = window.location.search.replace(/^\?/, '');
    const newQuery = params.toString();

    if (newQuery !== currentQuery) {
      lastWrittenQuery.current = newQuery;
      window.history.replaceState(null, '', newQuery ? `${pathname}?${newQuery}` : pathname);
    }
  }, [filterState, pathname, urlFiltersApplied]);

  // Tải trạng thái và tiến độ bài thi chuẩn xác theo từng tài khoản đăng nhập
  useEffect(() => {
    let isCancelled = false;

    async function hydrate() {
      const user = await getCurrentUser();
      if (isCancelled) return;

      // CHƯA ĐĂNG NHẬP -> Tất cả đề thi đều là 'untaken' (Vào thi), tuyệt đối không hiện 'Tiếp tục thi'
      if (!user) {
        setExams(
          initialExams.map((exam) => ({
            ...exam,
            status: 'untaken' as const,
            userProgress: undefined,
            userScore: undefined,
          }))
        );
        return;
      }

      const userScope = `user_${user.login}`;

      // Xoá các key cũ không có prefix tài khoản để không bị xung đột dữ liệu giữa các tài khoản/khách
      initialExams.forEach((exam) => {
        try {
          localStorage.removeItem(`exam_progress_${exam.id}`);
          localStorage.removeItem(`toeic_latest_attempt_${exam.id}`);
        } catch { /* noop */ }
      });

      // Nếu đã đăng nhập, tải điểm số và lịch sử các đề đã hoàn thành (completed) từ backend
      const latestHistoryMap: Record<string, import('@/services/examService').MyExamHistoryItem> = {};
      try {
        const history = await fetchMyExamHistory();
        if (!isCancelled && Array.isArray(history)) {
          history.forEach((item) => {
            if (item.examId != null) {
              const strId = String(item.examId);
              if (!latestHistoryMap[strId]) {
                latestHistoryMap[strId] = item;
              }
            }
          });
        }
      } catch {
        // Chưa đăng nhập hoặc offline
      }

      if (isCancelled) return;

      setExams(
        initialExams.map((exam) => {
          const examIdStr = String(exam.id);
          let latest = latestHistoryMap[examIdStr];

          if (!latest) {
            try {
              const cached = localStorage.getItem(`toeic_latest_attempt_${userScope}_${exam.id}`);
              if (cached) {
                latest = JSON.parse(cached);
              }
            } catch {
              // noop
            }
          }

          // 1. Kiểm tra tiến độ đang làm dở (in_progress)
          try {
            const saved = localStorage.getItem(`exam_progress_${userScope}_${exam.id}`);
            if (saved) {
              const progress = JSON.parse(saved);
              const isExpired = !progress.savedAt || (Date.now() - progress.savedAt >= 24 * 60 * 60 * 1000);

              if (!isExpired) {
                const answeredCount = progress.selectedAnswers
                  ? Object.keys(progress.selectedAnswers).length
                  : (progress.answeredCount || 0);
                const totalQ = progress.totalQuestions || exam.totalQuestions;

                return {
                  ...exam,
                  status: 'in_progress' as const,
                  userProgress: `${answeredCount}/${totalQ}`,
                  userScore: latest?.totalScore,
                  latestAttempt: latest ? {
                    attemptId: latest.attemptId,
                    totalScore: latest.totalScore,
                    listeningScore: latest.listeningScore,
                    readingScore: latest.readingScore,
                    correctAnswers: latest.correctAnswers,
                    wrongAnswers: latest.wrongAnswers,
                    skippedAnswers: latest.skippedAnswers,
                    completedAt: latest.completedAt,
                  } : undefined,
                };
              } else {
                localStorage.removeItem(`exam_progress_${userScope}_${exam.id}`);
              }
            }
          } catch {
            // localStorage unavailable
          }

          // 2. Kết quả lần thi gần nhất
          if (latest) {
            return {
              ...exam,
              status: 'completed' as const,
              userScore: latest.totalScore,
              userProgress: latest.correctAnswers != null ? `${latest.correctAnswers}/${exam.totalQuestions}` : undefined,
              latestAttempt: {
                attemptId: latest.attemptId,
                totalScore: latest.totalScore,
                listeningScore: latest.listeningScore,
                readingScore: latest.readingScore,
                correctAnswers: latest.correctAnswers,
                wrongAnswers: latest.wrongAnswers,
                skippedAnswers: latest.skippedAnswers,
                completedAt: latest.completedAt,
              },
            };
          }

          // 3. Chưa từng làm: untaken
          return {
            ...exam,
            status: 'untaken' as const,
            userScore: undefined,
            userProgress: undefined,
            latestAttempt: undefined,
          };
        })
      );
    }

    hydrate();

    const handleUpdate = () => {
      hydrate();
    };

    window.addEventListener('auth-state-changed', handleUpdate);
    window.addEventListener('exam-progress-updated', handleUpdate);
    window.addEventListener('exam-history-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      isCancelled = true;
      window.removeEventListener('auth-state-changed', handleUpdate);
      window.removeEventListener('exam-progress-updated', handleUpdate);
      window.removeEventListener('exam-history-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [initialExams]);

  const handleFilterChange = (updates: Partial<FilterState>) => {
    setFilterState((prev) => ({ ...prev, ...updates }));
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setFilterState(DEFAULT_FILTER_STATE);
  };

  const filteredExams = useMemo(() => {
    return exams
      .filter((exam) => {
        if (filterState.category !== 'all' && exam.category !== filterState.category) {
          return false;
        }
        if (filterState.source !== 'all' && exam.source !== filterState.source) {
          return false;
        }
        if (filterState.targetScore !== 'all' && exam.targetScore !== filterState.targetScore) {
          return false;
        }
        if (filterState.status !== 'all' && exam.status !== filterState.status) {
          return false;
        }
        if (filterState.searchQuery.trim()) {
          const query = filterState.searchQuery.toLowerCase();
          const matchTitle = exam.title.toLowerCase().includes(query);
          const matchDesc = exam.description.toLowerCase().includes(query);
          if (!matchTitle && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (filterState.sortBy === 'popular') {
          return b.takenCount - a.takenCount;
        }
        if (filterState.sortBy === 'hardest') {
          return a.averageScore - b.averageScore;
        }
        return Number(b.id) - Number(a.id);
      });
  }, [exams, filterState]);

  const visibleExams = preview ? filteredExams.slice(0, PREVIEW_COUNT) : filteredExams;

  return (
    <div className="space-y-6">
      {!preview && (
        <Suspense fallback={null}>
          <UrlQueryReader onQuery={applyUrlQuery} />
        </Suspense>
      )}

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-[28px] font-bold leading-9 tracking-tight text-slate-900">
            {preview ? 'Đề thi mới' : 'Đề thi thử TOEIC'}
          </h2>
          <p className="mt-1.5 text-[15px] text-slate-600">
            Chấm điểm theo thang ETS ngay khi nộp bài, xem lại đáp án từng câu.
          </p>
        </div>

        {preview && exams.length > 0 && (
          <Link
            href="/de-thi"
            className="inline-flex shrink-0 items-center gap-1 rounded text-sm font-semibold text-blue-700 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Xem tất cả {exams.length} đề
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        )}

        {!preview && exams.length > 0 && (
          <div className="relative w-full shrink-0 md:w-80">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Tìm đề thi"
              placeholder="Tìm theo tên đề"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        )}
      </div>

      {exams.length === 0 ? (
        <BackendUnavailableNotice />
      ) : (
        <>
          {!preview && (
            <FilterSection
              filterState={filterState}
              onFilterChange={handleFilterChange}
              onResetFilters={handleResetFilters}
              totalFiltered={filteredExams.length}
            />
          )}

          {visibleExams.length > 0 ? (
            <section
              aria-label="Danh sách đề thi"
              className={`grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 ${preview ? 'max-md:[&>*:nth-child(n+4)]:hidden' : ''}`}
            >
              {visibleExams.map((exam) => (
                <ExamCard key={`exam-${exam.id}`} card={exam} />
              ))}
            </section>
          ) : (
            <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 px-6 py-14 text-center">
              <h3 className="text-base font-semibold text-slate-900">Không có đề nào khớp bộ lọc</h3>
              <p className="mt-1 text-sm text-slate-600">Thử bỏ bớt điều kiện lọc hoặc đổi từ khóa tìm kiếm.</p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex h-10 items-center rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-900 transition-colors hover:border-primary hover:text-primary-container cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Bỏ lọc
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
