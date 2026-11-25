import { fetchApi } from '@/lib/api-client';
import { vocabMock } from './vocabMock';

/** Shapes mirror vocab-service responses one to one. */
export interface VocabTopic {
  id: number;
  name: string;
  level: number | null;
  wordCount: number;
  learnedCount: number;
  masteredCount: number;
}

export interface VocabWord {
  id: number;
  topicId: number;
  word: string;
  ipa: string | null;
  pos: string | null;
  meaningVi: string;
  exampleEn: string | null;
  exampleVi: string | null;
  audioUrl: string | null;
  level: number | null;
  toeicPart: number | null;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export type Rating = 'AGAIN' | 'HARD' | 'GOOD';
export type QuizMode = 'MEANING' | 'FILL_BLANK';

export interface ReviewSummary {
  fresh: number;
  learning: number;
  mastered: number;
  dueNow: number;
}
export interface NewWords {
  words: VocabWord[];
  remainingToday: number;
}
export interface Learned {
  wordId: number;
  box: number;
  nextReviewAt: string;
  xpGained: number;
}
export interface DueCard {
  word: VocabWord;
  box: number;
  nextReviewAt: string;
}
export interface ReviewResult {
  wordId: number;
  box: number;
  nextReviewAt: string;
  xpGained: number;
}

/** Sent before submission: never contains the correct option. */
export interface QuizQuestionDto {
  questionId: number;
  position: number;
  prompt: string;
  audioUrl: string | null;
  options: string[];
}
export interface QuizAnswer {
  questionId: number;
  selectedIndex: number;
  timeMs?: number;
}
export interface QuestionResult {
  questionId: number;
  selectedIndex: number | null;
  correctIndex: number;
  correct: boolean;
  word: VocabWord;
}
export interface PracticeStarted {
  sessionId: number;
  mode: QuizMode;
  questions: QuizQuestionDto[];
}
export interface PracticeResult {
  sessionId: number;
  correct: number;
  total: number;
  xpGained: number;
  results: QuestionResult[];
}

export type ChallengeStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'SUBMITTED';
export interface ChallengeToday {
  challengeId: number;
  date: string;
  questionCount: number;
  status: ChallengeStatus;
  score: number | null;
  correctCount: number | null;
}
export interface ChallengeStarted {
  challengeId: number;
  startedAt: string;
  questions: QuizQuestionDto[];
}
export interface ChallengeResult {
  challengeId: number;
  score: number;
  correct: number;
  total: number;
  totalTimeMs: number;
  xpGained: number;
  results: QuestionResult[];
}

export interface XpSummary {
  total: number;
  today: number;
  week: number;
}

export type LeaderboardScope = 'week' | 'all';
export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  points: number;
}
export interface Leaderboard {
  scope: LeaderboardScope;
  entries: LeaderboardEntry[];
  me: { rank: number | null; points: number };
}

export interface VocabStats {
  masteredWords: number;
  learnedWords: number;
  answered: number;
  correct: number;
  accuracy: number | null;
  last7Days: { date: string; newWords: number; reviewed: number; correct: number; xp: number }[];
}

/** Bật bằng NEXT_PUBLIC_VOCAB_MOCK=true để chạy giao diện khi chưa có backend. */
const USE_MOCK = process.env.NEXT_PUBLIC_VOCAB_MOCK === 'true';
const BASE = '/api/vocab';
const LEADERBOARD_TTL_MS = 30_000;

function get<T>(path: string): Promise<T> {
  return fetchApi<T>(`${BASE}${path}`);
}

function post<T>(path: string, body?: unknown): Promise<T> {
  return fetchApi<T>(`${BASE}${path}`, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) });
}

// Session caches: topics until progress changes, leaderboard at most once per 30s per scope.
let topicsCache: Promise<VocabTopic[]> | null = null;
const leaderboardCache = new Map<string, { at: number; data: Promise<Leaderboard> }>();

const httpApi = {
  topics(): Promise<VocabTopic[]> {
    topicsCache ??= get<VocabTopic[]>('/topics').catch((err) => {
      topicsCache = null;
      throw err;
    });
    return topicsCache;
  },
  topicWords: (topicId: number, page = 0, size = 50) => get<PageResponse<VocabWord>>(`/topics/${topicId}/words?page=${page}&size=${size}`),
  newWords: (topicId: number, limit = 10) => get<NewWords>(`/learn/new?topicId=${topicId}&limit=${limit}`),
  learn: (wordId: number) => post<Learned>(`/learn/${wordId}`),
  restartTopic: (topicId: number) => post<{ reset: number }>(`/learn/topics/${topicId}/restart`),
  dueCards: (limit = 20) => get<DueCard[]>(`/review/due?limit=${limit}`),
  reviewSummary: () => get<ReviewSummary>('/review/summary'),
  review: (wordId: number, rating: Rating) => post<ReviewResult>('/review', { wordId, rating }),
  savedWords: (page = 0, size = 50) => get<PageResponse<VocabWord>>(`/saved-words?page=${page}&size=${size}`),
  saveWord: (wordId: number) => post<void>('/saved-words', { wordId }),
  removeSavedWord: (wordId: number) => fetchApi<void>(`${BASE}/saved-words/${wordId}`, { method: 'DELETE' }),
  startPractice: (body: { topicId?: number; mode: QuizMode; size: 10 | 20 }) => post<PracticeStarted>('/practice/start', body),
  submitPractice: (sessionId: number, answers: QuizAnswer[]) => post<PracticeResult>(`/practice/${sessionId}/submit`, { answers }),
  challengeToday: () => get<ChallengeToday>('/challenges/today'),
  startChallenge: (id: number) => post<ChallengeStarted>(`/challenges/${id}/start`),
  submitChallenge: (id: number, answers: QuizAnswer[]) => post<ChallengeResult>(`/challenges/${id}/submit`, { answers }),
  xp: () => get<XpSummary>('/xp/me'),
  leaderboard(scope: LeaderboardScope): Promise<Leaderboard> {
    const cached = leaderboardCache.get(scope);
    if (cached && Date.now() - cached.at < LEADERBOARD_TTL_MS) return cached.data;
    const data = get<Leaderboard>(`/leaderboard?scope=${scope}&limit=50`).catch((err) => {
      leaderboardCache.delete(scope);
      throw err;
    });
    leaderboardCache.set(scope, { at: Date.now(), data });
    return data;
  },
  stats: () => get<VocabStats>('/stats/me'),
};

export type VocabApi = typeof httpApi;

export const vocabApi: VocabApi = USE_MOCK ? vocabMock : httpApi;

/** Call after learning or reviewing so topic progress bars refresh. */
export function invalidateTopics() {
  topicsCache = null;
}

/** Call after earning XP when the next read must show the new rank (bypasses the 30s cache once). */
export function invalidateLeaderboard() {
  leaderboardCache.clear();
}
