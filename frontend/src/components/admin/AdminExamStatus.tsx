export default function AdminExamStatus({ isPublished }: { isPublished?: boolean }) {
  // Same rule the exam list used before: a missing flag counts as published.
  const published = isPublished !== false;
  return (
    <span className={`adm-status${published ? '' : ' warn'}`}>
      <span className="adm-dot" aria-hidden="true" />
      {published ? 'Công khai' : 'Bản nháp'}
    </span>
  );
}
