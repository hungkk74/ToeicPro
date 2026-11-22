interface ExamDirectionsProps {
  partNumber?: number;
  partName?: string;
}

const PART_DIRECTIONS: Record<number, string> = {
  1: 'Nghe 4 câu mô tả bức tranh và chọn câu mô tả đúng nhất những gì bạn thấy.',
  2: 'Nghe một câu hỏi hoặc phát biểu cùng 3 phản hồi (A, B, C), chọn phản hồi phù hợp nhất.',
  3: 'Nghe đoạn hội thoại giữa hai hoặc nhiều người, rồi trả lời 3 câu hỏi về nội dung.',
  4: 'Nghe một bài nói ngắn như thông báo hay quảng cáo, rồi trả lời 3 câu hỏi về nội dung.',
  5: 'Mỗi câu thiếu một từ hoặc cụm từ. Chọn phương án (A, B, C, D) hoàn chỉnh câu đúng nhất.',
  6: 'Đọc đoạn văn có các chỗ trống được đánh số và chọn từ, cụm từ hoặc câu phù hợp cho từng chỗ.',
  7: 'Đọc một hoặc nhiều văn bản (email, thông báo, bài báo…) và trả lời các câu hỏi bên dưới.',
};

export default function ExamDirections({ partNumber = 1, partName }: ExamDirectionsProps) {
  const skill = partNumber >= 5 ? 'Reading' : 'Listening';

  return (
    <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3.5 sm:px-5">
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-md bg-primary px-2 py-0.5 text-xs font-semibold text-white">Part {partNumber}</span>
        <span className="font-semibold text-blue-900">{skill}</span>
        {partName && partName !== `Part ${partNumber}` && <span className="text-blue-800/80">{partName}</span>}
      </p>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-slate-700">{PART_DIRECTIONS[partNumber] ?? PART_DIRECTIONS[1]}</p>
    </div>
  );
}
