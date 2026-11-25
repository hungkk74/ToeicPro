import Link from 'next/link';
import type { VocabTopic } from '@/services/vocabApi';
import { ProgressBar, numberVi } from './VocabUi';

export default function TopicCard({ topic }: { topic: VocabTopic }) {
  const done = topic.wordCount > 0 && topic.learnedCount >= topic.wordCount;
  return (
    <article className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-bold text-slate-900 leading-snug">{topic.name}</h3>
        {topic.level != null && (
          <span className="shrink-0 text-xs font-medium text-slate-600 bg-slate-100 rounded-md px-2 py-0.5">Cấp {topic.level}</span>
        )}
      </div>
      <div className="mt-4">
        <ProgressBar value={topic.masteredCount} max={topic.wordCount} label={`Đã thuộc ${topic.masteredCount} trên ${topic.wordCount} từ`} />
        <p className="mt-2 text-sm text-slate-600 tabular-nums">
          Đã thuộc {numberVi.format(topic.masteredCount)}/{numberVi.format(topic.wordCount)} · Đã học {numberVi.format(topic.learnedCount)}
        </p>
      </div>
      <Link href={`/vocab/learn/${topic.id}`} className={`mt-4 ${done ? 'btn-secondary' : 'btn-primary'}`}>
        {done ? 'Xem lại' : 'Học'}
      </Link>
    </article>
  );
}
