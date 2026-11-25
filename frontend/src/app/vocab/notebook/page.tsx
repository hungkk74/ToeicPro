'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Trash2, Volume2 } from 'lucide-react';
import FlashCard from '@/components/vocab/FlashCard';
import { EmptyState, ErrorState, LoadingBlock, numberVi } from '@/components/vocab/VocabUi';
import { useHotkeys } from '@/hooks/useCardQueue';
import { canSpeak, speak } from '@/lib/speech';
import { vocabApi, type VocabWord } from '@/services/vocabApi';

const PAGE_SIZE = 50;

export default function NotebookPage() {
  const [words, setWords] = useState<VocabWord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [studying, setStudying] = useState(false);
  const [speechOk, setSpeechOk] = useState(false);

  useEffect(() => setSpeechOk(canSpeak()), []);

  useEffect(() => {
    let active = true;
    setStatus('loading');
    vocabApi.savedWords(page, PAGE_SIZE).then(
      (res) => {
        if (!active) return;
        setWords((prev) => (page === 0 ? res.content : [...prev, ...res.content]));
        setTotal(res.totalElements);
        setStatus('ready');
      },
      () => active && setStatus('error'),
    );
    return () => {
      active = false;
    };
  }, [page]);

  const remove = (word: VocabWord) => {
    setWords((ws) => ws.filter((w) => w.id !== word.id));
    setTotal((t) => t - 1);
    vocabApi.removeSavedWord(word.id).catch(() => {
      setWords((ws) => [word, ...ws]);
      setTotal((t) => t + 1);
    });
  };

  if (studying && words.length > 0) return <NotebookStudy words={words} onExit={() => setStudying(false)} />;
  if (status === 'loading' && words.length === 0) return <LoadingBlock label="Đang tải sổ tay" />;
  if (status === 'error' && words.length === 0) return <ErrorState onRetry={() => setPage(0)} />;
  if (words.length === 0) {
    return (
      <EmptyState
        title="Sổ tay còn trống"
        description="Khi học hoặc ôn, bấm ngôi sao trên mặt sau của thẻ để lưu từ vào đây."
        action={
          <Link href="/vocab/learn" className="btn-primary">
            Học từ mới
          </Link>
        }
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Sổ tay của tôi</h1>
          <p className="text-sm text-slate-600 tabular-nums">{numberVi.format(total)} từ đã lưu</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setStudying(true)}>
          Ôn các từ này
        </button>
      </div>

      <ul className="mt-5 bg-white rounded-xl border border-slate-200 shadow-xs divide-y divide-slate-100">
        {words.map((w) => (
          <li key={w.id} className="flex items-center gap-3 px-4 py-3">
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-900">
                {w.word} {w.ipa && <span className="font-normal text-sm text-slate-500">{w.ipa}</span>}
              </p>
              <p className="text-sm text-slate-600 truncate">{w.meaningVi}</p>
            </div>
            {speechOk && (
              <button
                type="button"
                onClick={() => speak(w.word, w.audioUrl)}
                aria-label={`Phát âm ${w.word}`}
                className="w-11 h-11 shrink-0 rounded-lg flex items-center justify-center text-slate-500 hover:text-blue-700 hover:bg-blue-50"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => remove(w)}
              aria-label={`Xoá ${w.word} khỏi sổ tay`}
              className="w-11 h-11 shrink-0 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </li>
        ))}
      </ul>

      {words.length < total && (
        <button type="button" className="btn-secondary mt-4 w-full" disabled={status === 'loading'} onClick={() => setPage((p) => p + 1)}>
          {status === 'loading' ? 'Đang tải...' : 'Xem thêm'}
        </button>
      )}
    </div>
  );
}

/** Flip-through of saved words; no ratings are sent since saved words may not be in the review schedule. */
function NotebookStudy({ words, onExit }: { words: VocabWord[]; onExit: () => void }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const go = (delta: number) => {
    setFlipped(false);
    setIndex((i) => Math.min(words.length - 1, Math.max(0, i + delta)));
  };

  useHotkeys({ Space: () => setFlipped((f) => !f), ArrowRight: () => go(1), ArrowLeft: () => go(-1) });

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex items-center justify-between">
        <button type="button" className="btn-secondary" onClick={onExit}>
          Về sổ tay
        </button>
        <span className="text-sm text-slate-600 tabular-nums">
          {index + 1}/{words.length}
        </span>
      </div>
      <div className="mt-4">
        <FlashCard word={words[index]} flipped={flipped} onFlip={() => setFlipped((f) => !f)} onSwipe={(dir) => go(dir === 'right' ? -1 : 1)} />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" className="btn-secondary" disabled={index === 0} onClick={() => go(-1)}>
          Thẻ trước
        </button>
        <button type="button" className="btn-primary" disabled={index === words.length - 1} onClick={() => go(1)}>
          Thẻ tiếp
        </button>
      </div>
    </div>
  );
}
