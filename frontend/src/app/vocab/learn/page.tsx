'use client';

import TopicCard from '@/components/vocab/TopicCard';
import { EmptyState, ErrorState, LoadingBlock } from '@/components/vocab/VocabUi';
import { useVocabQuery } from '@/hooks/useVocabQuery';
import { vocabApi } from '@/services/vocabApi';

const loadTopics = () => vocabApi.topics();

export default function LearnTopicsPage() {
  const { state, reload } = useVocabQuery(loadTopics);

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-900">Chọn chủ đề để học</h1>
      <p className="mt-1 text-sm text-slate-600">Học từ mới bằng flashcard. Mỗi ngày có giới hạn số từ mới (VIP không giới hạn); từ đã học vẫn xem lại được bất cứ lúc nào.</p>
      <div className="mt-5">
        {state.status === 'loading' && <LoadingBlock label="Đang tải chủ đề" />}
        {state.status === 'error' && <ErrorState onRetry={reload} />}
        {state.status === 'ready' &&
          (state.data.length === 0 ? (
            <EmptyState title="Chưa có chủ đề nào" description="Bộ từ vựng đang được cập nhật, vui lòng quay lại sau." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {state.data.map((t) => (
                <TopicCard key={t.id} topic={t} />
              ))}
            </div>
          ))}
      </div>
    </div>
  );
}
