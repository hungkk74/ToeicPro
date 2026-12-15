import Link from 'next/link';
import { Lock } from 'lucide-react';
import type { ExamReviewDTO } from '@/types/backend';

/** Explains why a review has no explanations or transcripts. Renders nothing for VIP members. */
export default function VipNotice({ review }: { review: ExamReviewDTO | null }) {
  if (!review?.canViewAnswers || review.vip === true) return null;
  return (
    <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
      <Lock aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-500" />
      {review.vip === false ? (
        <>
          <span className="min-w-0 flex-1">Lời giải chi tiết và lời thoại dành cho gói VIP.</span>
          <Link href="/goi-vip" className="font-semibold text-blue-700 hover:text-blue-800">
            Xem gói VIP
          </Link>
        </>
      ) : (
        <span>Chưa kiểm tra được gói VIP nên lời giải đang ẩn. Hãy tải lại trang sau ít phút.</span>
      )}
    </div>
  );
}
