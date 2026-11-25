import { ApiError } from '@/lib/api-client';
import type {
  ChallengeResult,
  ChallengeStatus,
  DueCard,
  Leaderboard,
  LeaderboardScope,
  QuizAnswer,
  QuizMode,
  QuizQuestionDto,
  QuestionResult,
  Rating,
  VocabApi,
  VocabTopic,
  VocabWord,
} from './vocabApi';

/**
 * In-memory stand-in for vocab-service (NEXT_PUBLIC_VOCAB_MOCK=true). Grading happens here, like on the
 * server: questions handed to the UI never carry the correct index.
 */
const TOPICS: Omit<VocabTopic, 'learnedCount' | 'masteredCount' | 'wordCount'>[] = [
  { id: 1, name: 'Văn phòng & Công việc', level: 1 },
  { id: 2, name: 'Du lịch & Công tác', level: 1 },
  { id: 3, name: 'Tài chính & Mua bán', level: 2 },
];

const RAW: [number, string, string, string, string, string, string][] = [
  [1, 'schedule', '/ˈskedʒ.uːl/', 'noun', 'lịch trình', 'Please check the schedule before you book the meeting room.', 'Vui lòng xem lịch trước khi đặt phòng họp.'],
  [1, 'deadline', '/ˈded.laɪn/', 'noun', 'hạn chót', 'The deadline for the sales report is Friday noon.', 'Hạn chót nộp báo cáo doanh số là trưa thứ Sáu.'],
  [1, 'colleague', '/ˈkɑː.liːɡ/', 'noun', 'đồng nghiệp', 'A colleague from the design team will join us today.', 'Một đồng nghiệp bên nhóm thiết kế sẽ tham gia cùng chúng ta hôm nay.'],
  [1, 'submit', '/səbˈmɪt/', 'verb', 'nộp, đệ trình', 'Applicants must submit the form by email.', 'Ứng viên phải nộp mẫu đơn qua email.'],
  [1, 'approve', '/əˈpruːv/', 'verb', 'phê duyệt', 'The manager approved the new training plan.', 'Quản lý đã phê duyệt kế hoạch đào tạo mới.'],
  [1, 'postpone', '/poʊstˈpoʊn/', 'verb', 'hoãn lại', 'The workshop was postponed until next month.', 'Buổi hội thảo đã được hoãn sang tháng sau.'],
  [2, 'itinerary', '/aɪˈtɪn.ə.rer.i/', 'noun', 'lịch trình chuyến đi', 'Your travel itinerary has been sent to your inbox.', 'Lịch trình chuyến đi đã được gửi vào hộp thư của bạn.'],
  [2, 'reservation', '/ˌrez.ɚˈveɪ.ʃən/', 'noun', 'sự đặt chỗ', 'I would like to change my hotel reservation.', 'Tôi muốn thay đổi việc đặt phòng khách sạn.'],
  [2, 'luggage', '/ˈlʌɡ.ɪdʒ/', 'noun', 'hành lý', 'Passengers may bring one piece of carry-on luggage.', 'Hành khách được mang một kiện hành lý xách tay.'],
  [2, 'delay', '/dɪˈleɪ/', 'noun', 'sự chậm trễ', 'Heavy rain caused a short delay at the airport.', 'Mưa lớn gây chậm trễ một chút tại sân bay.'],
  [2, 'destination', '/ˌdes.təˈneɪ.ʃən/', 'noun', 'điểm đến', 'Hoi An is a popular destination for tourists.', 'Hội An là điểm đến được nhiều du khách yêu thích.'],
  [3, 'invoice', '/ˈɪn.vɔɪs/', 'noun', 'hóa đơn', 'The invoice must be paid within thirty days.', 'Hóa đơn phải được thanh toán trong vòng ba mươi ngày.'],
  [3, 'budget', '/ˈbʌdʒ.ɪt/', 'noun', 'ngân sách', 'The project stayed within its budget.', 'Dự án đã nằm trong phạm vi ngân sách.'],
  [3, 'refund', '/ˈriː.fʌnd/', 'noun', 'khoản hoàn tiền', 'Customers can request a refund within a week.', 'Khách hàng có thể yêu cầu hoàn tiền trong vòng một tuần.'],
  [3, 'discount', '/ˈdɪs.kaʊnt/', 'noun', 'sự giảm giá', 'Members receive a ten percent discount.', 'Thành viên được giảm giá mười phần trăm.'],
  [3, 'warranty', '/ˈwɔːr.ən.ti/', 'noun', 'chế độ bảo hành', 'The printer comes with a two-year warranty.', 'Máy in có chế độ bảo hành hai năm.'],
];

const WORDS: VocabWord[] = RAW.map(([topicId, word, ipa, pos, meaningVi, exampleEn, exampleVi], i) => ({
  id: i + 1,
  topicId,
  word,
  ipa,
  pos,
  meaningVi,
  exampleEn,
  exampleVi,
  audioUrl: null,
  level: 1,
  toeicPart: 5,
}));

const progress = new Map<number, { box: number; due: number }>();
const saved = new Set<number>();
const sessions = new Map<number, { questions: (QuizQuestionDto & { correctIndex: number; wordId: number })[]; submitted: boolean }>();
let challenge: { status: ChallengeStatus; score: number | null; correct: number | null } = { status: 'NOT_STARTED', score: null, correct: null };
let xp = { total: 120, today: 0, week: 40 };
let nextSessionId = 1;
const DAY = 86_400_000;
const CHALLENGE_ID = 1;

const delay = <T>(value: T, ms = 250) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));
const shuffle = <T>(items: T[]) => [...items].sort(() => Math.random() - 0.5);

function buildQuestions(mode: QuizMode, words: VocabWord[], startId: number) {
  return words.map((w, i) => {
    const answer = mode === 'FILL_BLANK' ? w.word : w.meaningVi;
    const distractors = shuffle(WORDS.filter((o) => o.id !== w.id))
      .slice(0, 3)
      .map((o) => (mode === 'FILL_BLANK' ? o.word : o.meaningVi));
    const options = shuffle([answer, ...distractors]);
    const prompt = mode === 'FILL_BLANK' ? (w.exampleEn ?? '').replace(new RegExp(`\\b${w.word}\\w*`, 'i'), '_____') : w.word;
    return { questionId: startId + i, position: i + 1, prompt, audioUrl: null, options, correctIndex: options.indexOf(answer), wordId: w.id };
  });
}

function grade(questions: { questionId: number; correctIndex: number; wordId: number }[], answers: QuizAnswer[]): QuestionResult[] {
  const byId = new Map(answers.map((a) => [a.questionId, a.selectedIndex]));
  return questions.map((q) => {
    const selected = byId.get(q.questionId) ?? null;
    return { questionId: q.questionId, selectedIndex: selected, correctIndex: q.correctIndex, correct: selected === q.correctIndex, word: WORDS[q.wordId - 1] };
  });
}

const strip = ({ questionId, position, prompt, audioUrl, options }: QuizQuestionDto): QuizQuestionDto => ({ questionId, position, prompt, audioUrl, options });

const leaderboardFor = (scope: LeaderboardScope): Leaderboard => {
  const others = [
    { displayName: 'Minh Anh', points: scope === 'week' ? 420 : 3_120 },
    { displayName: 'Quốc Bảo', points: scope === 'week' ? 360 : 2_870 },
    { displayName: 'Thu Hà', points: scope === 'week' ? 300 : 2_410 },
    { displayName: 'Gia Huy', points: scope === 'week' ? 180 : 1_990 },
    { displayName: 'Lan Chi', points: scope === 'week' ? 95 : 1_204 },
  ];
  const mine = scope === 'week' ? xp.week : xp.total;
  const all = [...others, { displayName: 'Bạn', points: mine }].sort((a, b) => b.points - a.points);
  return {
    scope,
    entries: all.map((e, i) => ({ rank: i + 1, ...e })),
    me: { rank: all.findIndex((e) => e.displayName === 'Bạn') + 1, points: mine },
  };
};

function earn(amount: number) {
  xp = { total: xp.total + amount, today: xp.today + amount, week: xp.week + amount };
  return amount;
}

export const vocabMock: VocabApi = {
  topics: () =>
    delay(
      TOPICS.map((t) => {
        const words = WORDS.filter((w) => w.topicId === t.id);
        return {
          ...t,
          wordCount: words.length,
          learnedCount: words.filter((w) => progress.has(w.id)).length,
          masteredCount: words.filter((w) => (progress.get(w.id)?.box ?? 0) >= 4).length,
        };
      }),
    ),
  topicWords: (topicId) => {
    const content = WORDS.filter((w) => w.topicId === topicId);
    return delay({ content, page: 0, size: content.length, totalElements: content.length, totalPages: 1 });
  },
  newWords: (topicId, limit = 10) =>
    delay({ words: WORDS.filter((w) => w.topicId === topicId && !progress.has(w.id)).slice(0, limit), remainingToday: 15 }),
  learn: (wordId) => {
    if (progress.has(wordId)) return Promise.reject(new ApiError(409, 'already learned'));
    progress.set(wordId, { box: 1, due: Date.now() });
    return delay({ wordId, box: 1, nextReviewAt: new Date(Date.now() + DAY).toISOString(), xpGained: earn(2) });
  },
  restartTopic: (topicId) => {
    let reset = 0;
    for (const w of WORDS.filter((x) => x.topicId === topicId)) {
      if (progress.has(w.id)) {
        progress.set(w.id, { box: 1, due: Date.now() });
        reset++;
      }
    }
    return delay({ reset });
  },
  reviewSummary: () => {
    const all = Array.from(progress.values());
    return delay({
      fresh: all.filter((p) => p.box === 1).length,
      learning: all.filter((p) => p.box === 2 || p.box === 3).length,
      mastered: all.filter((p) => p.box >= 4).length,
      dueNow: all.filter((p) => p.due <= Date.now()).length,
    });
  },
  dueCards: (limit = 20) =>
    delay(
      Array.from(progress.entries())
        .filter(([, p]) => p.due <= Date.now())
        .slice(0, limit)
        .map(([id, p]): DueCard => ({ word: WORDS[id - 1], box: p.box, nextReviewAt: new Date(p.due).toISOString() })),
    ),
  review: (wordId, rating: Rating) => {
    const p = progress.get(wordId);
    if (!p) return Promise.reject(new ApiError(404, 'not learned'));
    const box = rating === 'GOOD' ? Math.min(p.box + 1, 5) : rating === 'HARD' ? p.box : 1;
    progress.set(wordId, { box, due: Date.now() + DAY });
    return delay({ wordId, box, nextReviewAt: new Date(Date.now() + DAY).toISOString(), xpGained: rating === 'GOOD' ? earn(1) : 0 });
  },
  savedWords: () => {
    const content = WORDS.filter((w) => saved.has(w.id));
    return delay({ content, page: 0, size: 50, totalElements: content.length, totalPages: 1 });
  },
  saveWord: (wordId) => {
    saved.add(wordId);
    return delay(undefined);
  },
  removeSavedWord: (wordId) => {
    saved.delete(wordId);
    return delay(undefined);
  },
  startPractice: ({ topicId, mode, size }) => {
    const pool = shuffle(WORDS.filter((w) => !topicId || w.topicId === topicId)).slice(0, size);
    const sessionId = nextSessionId++;
    const questions = buildQuestions(mode, pool, sessionId * 100);
    sessions.set(sessionId, { questions, submitted: false });
    return delay({ sessionId, mode, questions: questions.map(strip) });
  },
  submitPractice: (sessionId, answers) => {
    const session = sessions.get(sessionId);
    if (!session) return Promise.reject(new ApiError(404, 'no session'));
    if (session.submitted) return Promise.reject(new ApiError(409, 'already submitted'));
    session.submitted = true;
    const results = grade(session.questions, answers);
    const correct = results.filter((r) => r.correct).length;
    return delay({ sessionId, correct, total: results.length, xpGained: earn(correct * 2), results });
  },
  challengeToday: () =>
    delay({ challengeId: CHALLENGE_ID, date: new Date().toISOString().slice(0, 10), questionCount: 10, status: challenge.status, score: challenge.score, correctCount: challenge.correct }),
  startChallenge: () => {
    if (challenge.status === 'SUBMITTED') return Promise.reject(new ApiError(409, 'done'));
    if (!sessions.has(-CHALLENGE_ID)) {
      sessions.set(-CHALLENGE_ID, { questions: buildQuestions('MEANING', shuffle(WORDS).slice(0, 10), 9000), submitted: false });
    }
    challenge = { ...challenge, status: 'IN_PROGRESS' };
    return delay({ challengeId: CHALLENGE_ID, startedAt: new Date().toISOString(), questions: sessions.get(-CHALLENGE_ID)!.questions.map(strip) });
  },
  submitChallenge: (_id, answers): Promise<ChallengeResult> => {
    const session = sessions.get(-CHALLENGE_ID);
    if (!session) return Promise.reject(new ApiError(400, 'not started'));
    if (session.submitted) return Promise.reject(new ApiError(409, 'already submitted'));
    session.submitted = true;
    const results = grade(session.questions, answers);
    const correct = results.filter((r) => r.correct).length;
    const score = correct * 130;
    challenge = { status: 'SUBMITTED', score, correct };
    const totalTimeMs = answers.reduce((sum, a) => sum + (a.timeMs ?? 0), 0);
    return delay({ challengeId: CHALLENGE_ID, score, correct, total: results.length, totalTimeMs, xpGained: earn(Math.floor(score / 10)), results });
  },
  xp: () => delay({ ...xp }),
  leaderboard: (scope) => delay(leaderboardFor(scope)),
  stats: () =>
    delay({
      masteredWords: Array.from(progress.values()).filter((p) => p.box >= 4).length,
      learnedWords: progress.size,
      answered: 0,
      correct: 0,
      accuracy: null,
      last7Days: [],
    }),
};
