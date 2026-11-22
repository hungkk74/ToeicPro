'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type CellState = 'correct' | 'wrong' | 'skipped';

const FIRST_QUESTION = 101;
const QUESTION_COUNT = 30;
const ANSWER_START_MS = 300;
const ANSWER_STEP_MS = 70;
const GRADE_START_MS = 2500;
const GRADE_STEP_MS = 15;
// One full answer → grade → hold cycle; keep in sync with the hero-* delays in globals.css.
const CYCLE_MS = 5500;

const SLIDES = ['Chấm điểm tức thì', 'Bảng kết quả', 'Chuỗi học tập'] as const;
const WEEK_DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const STUDIED_DAYS = 4;

const CELL_CLASS: Record<CellState, string> = {
  correct: 'hero-cell-correct',
  wrong: 'hero-cell-wrong',
  skipped: '',
};

// Deterministic first run so the server and client render identical markup.
const INITIAL_STATES: CellState[] = Array.from({ length: QUESTION_COUNT }, (_, i) => {
  const question = FIRST_QUESTION + i;
  if (question === 109 || question === 123) return 'skipped';
  return [105, 112, 120, 127].includes(question) ? 'wrong' : 'correct';
});

function randomStates(): CellState[] {
  return Array.from({ length: QUESTION_COUNT }, () => {
    const r = Math.random();
    return r < 0.07 ? 'skipped' : r < 0.25 ? 'wrong' : 'correct';
  });
}

function countStates(states: CellState[]) {
  const correct = states.filter((s) => s === 'correct').length;
  const wrong = states.filter((s) => s === 'wrong').length;
  return { correct, wrong, skipped: states.length - correct - wrong };
}

function GradingSlide({ states }: { states: CellState[] }) {
  let answeredSoFar = 0;
  const answered = states.filter((s) => s !== 'skipped').length;

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-slate-900">
          Part 5 · Câu {FIRST_QUESTION}–{FIRST_QUESTION + QUESTION_COUNT - 1}
        </span>
        <span className="relative text-xs font-medium">
          <span className="hero-answering text-slate-500">Đang làm bài</span>
          <span className="hero-graded absolute right-0 top-0 whitespace-nowrap text-slate-900">Đã chấm điểm</span>
        </span>
      </div>

      <div className="mt-3 h-1 bg-slate-100 rounded-full overflow-hidden">
        <div className="hero-progress h-full bg-blue-600 rounded-full" style={{ width: `${(answered / QUESTION_COUNT) * 100}%` }} />
      </div>

      <div className="mt-4 grid grid-cols-6 gap-2" aria-hidden="true">
        {states.map((state, i) => {
          const answerDelay = state === 'skipped' ? 0 : ANSWER_START_MS + answeredSoFar++ * ANSWER_STEP_MS;
          const style = {
            '--answer-delay': `${answerDelay}ms`,
            '--grade-delay': `${GRADE_START_MS + i * GRADE_STEP_MS}ms`,
          } as CSSProperties;
          return (
            <div
              key={i}
              style={style}
              className={`h-10 rounded-md flex items-center justify-center text-sm font-medium tabular-nums bg-slate-50 text-slate-700 border border-slate-200/80 ${CELL_CLASS[state]}`}
            >
              {FIRST_QUESTION + i}
            </div>
          );
        })}
      </div>

      <div className="hero-graded mt-5 pt-4 border-t border-slate-100 flex items-center gap-4 text-xs text-slate-600">
        <Legend color="bg-emerald-600" label="Đúng" />
        <Legend color="bg-rose-600" label="Sai" />
        <Legend color="bg-slate-200" label="Chưa làm" />
      </div>
    </>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`w-2.5 h-2.5 rounded-sm ${color}`} />
      {label}
    </span>
  );
}

// Mirrors the metrics block of ScoreSummaryTab, fed by the run shown on the grading slide.
function ResultSlide({ states }: { states: CellState[] }) {
  const { correct, wrong, skipped } = countStates(states);
  const answered = correct + wrong;
  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  const metrics = [
    { label: 'Đúng', value: correct, dot: 'bg-emerald-600' },
    { label: 'Sai', value: wrong, dot: 'bg-rose-600' },
    { label: 'Chưa làm', value: skipped, dot: 'bg-slate-300' },
  ];

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-slate-900">Kết quả Part 5</span>
        <span className="text-xs text-slate-500">Lượt chấm vừa minh hoạ</span>
      </div>

      <div className="mt-6 flex items-baseline gap-2">
        <span className="text-5xl font-bold tracking-tight text-slate-900 tabular-nums">{accuracy}%</span>
        <span className="text-sm text-slate-500">chính xác trên {answered} câu đã làm</span>
      </div>

      <div className="mt-5 h-2 bg-slate-100 rounded-full overflow-hidden flex" aria-hidden="true">
        <div className="bg-emerald-600 h-full" style={{ width: `${(correct / QUESTION_COUNT) * 100}%` }} />
        <div className="bg-rose-600 h-full" style={{ width: `${(wrong / QUESTION_COUNT) * 100}%` }} />
        <div className="bg-slate-300 h-full" style={{ width: `${(skipped / QUESTION_COUNT) * 100}%` }} />
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-2.5">
        {metrics.map((m) => (
          <div key={m.label} className="py-3 px-2 rounded-lg bg-slate-50 border border-slate-200 text-center flex flex-col-reverse">
            <dt className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600">
              <span className={`w-2 h-2 rounded-full ${m.dot}`} />
              {m.label}
            </dt>
            <dd className="text-xl font-bold text-slate-900 tabular-nums">{m.value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-auto pt-5 text-sm text-slate-600 leading-relaxed">
        Bài thi đầy đủ còn có điểm quy đổi trên thang 990, điểm Listening và Reading, cùng đáp án và giải thích từng câu.
      </p>
    </>
  );
}

function StreakSlide() {
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-slate-900">Chuỗi học tập</span>
        <span className="text-xs font-medium text-slate-600 bg-slate-100 border border-slate-200 rounded-md px-2 py-0.5">
          Sắp ra mắt
        </span>
      </div>

      <div className="mt-6 flex items-baseline gap-2">
        <span className="text-5xl font-bold tracking-tight text-slate-900 tabular-nums">{STUDIED_DAYS}</span>
        <span className="text-sm text-slate-500">ngày luyện tập liên tiếp</span>
      </div>

      <div className="mt-6 grid grid-cols-7 gap-2" aria-hidden="true">
        {WEEK_DAYS.map((day, i) => {
          const done = i < STUDIED_DAYS;
          const today = i === STUDIED_DAYS;
          return (
            <div key={day} className="flex flex-col items-center gap-2">
              <div
                style={done ? ({ '--answer-delay': `${200 + i * 120}ms` } as CSSProperties) : undefined}
                className={`w-full h-10 rounded-md border bg-slate-50 ${
                  done ? 'border-slate-200 hero-day-done' : today ? 'border-blue-600 border-dashed' : 'border-slate-200'
                }`}
              />
              <span className={`text-xs ${today ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>{day}</span>
            </div>
          );
        })}
      </div>

      <p className="mt-auto pt-6 text-sm text-slate-600 leading-relaxed">
        Theo dõi số ngày luyện tập liên tiếp để giữ nhịp ôn thi đều đặn. Ô nét đứt là hôm nay.
      </p>
    </>
  );
}

export default function HeroShowcase() {
  const rootRef = useRef<HTMLDivElement>(null);
  const runStartedAt = useRef(0);
  const [slide, setSlide] = useState(0);
  const [run, setRun] = useState({ id: 0, states: INITIAL_STATES });
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(el);
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    runStartedAt.current = performance.now();
  }, [run.id]);

  // Loop only while someone can actually see it; each cycle is one state update, the motion itself is CSS.
  const looping = slide === 0 && inView && pageVisible && !hovered;
  useEffect(() => {
    if (!looping || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const elapsed = performance.now() - runStartedAt.current;
    const timer = setTimeout(
      () => setRun((prev) => ({ id: prev.id + 1, states: randomStates() })),
      Math.max(0, CYCLE_MS - elapsed),
    );
    return () => clearTimeout(timer);
  }, [looping, run.id]);

  const goTo = (index: number) => {
    const next = (index + SLIDES.length) % SLIDES.length;
    if (next === 0) setRun((prev) => ({ id: prev.id + 1, states: randomStates() }));
    setSlide(next);
  };

  const navButton =
    'absolute top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm text-slate-600 hover:text-slate-900 hover:border-slate-300 flex items-center justify-center cursor-pointer transition-opacity duration-150 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100';

  return (
    <figure className="w-full max-w-xl mx-auto lg:mr-0">
      <div
        ref={rootRef}
        className="relative group"
        role="region"
        aria-roledescription="carousel"
        aria-label="Minh hoạ tính năng"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <p className="sr-only" aria-live="polite">
          {SLIDES[slide]}
        </p>
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
          <div key={slide === 0 ? `run-${run.id}` : `slide-${slide}`} className="hero-slide-in h-[22rem] flex flex-col">
            {slide === 0 && <GradingSlide states={run.states} />}
            {slide === 1 && <ResultSlide states={run.states} />}
            {slide === 2 && <StreakSlide />}
          </div>
        </div>

        <button type="button" onClick={() => goTo(slide - 1)} aria-label="Minh hoạ trước" className={`${navButton} -left-4`}>
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => goTo(slide + 1)} aria-label="Minh hoạ tiếp theo" className={`${navButton} -right-4`}>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-4">
        <figcaption className="text-xs text-slate-500">Minh hoạ giao diện; kết quả mỗi lượt là ngẫu nhiên.</figcaption>
        <div className="flex items-center">
          {SLIDES.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => goTo(i)}
              aria-label={label}
              aria-current={slide === i}
              className="p-1.5 cursor-pointer"
            >
              <span className={`block h-1.5 rounded-full transition-all ${slide === i ? 'w-5 bg-blue-600' : 'w-1.5 bg-slate-300'}`} />
            </button>
          ))}
        </div>
      </div>
    </figure>
  );
}
