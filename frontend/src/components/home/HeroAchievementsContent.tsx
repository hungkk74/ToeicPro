import OwlLatestResult from '@/components/mascot/OwlLatestResult';
import type { ExamMetaMap } from '@/hooks/useLatestResult';

export default function HeroAchievementsContent({ examMeta }: { examMeta: ExamMetaMap }) {
  return (
    <div className="hero-achievements-in flex flex-col items-center gap-6 sm:flex-row sm:items-stretch sm:gap-8">
      <OwlLatestResult examMeta={examMeta} owlSize="clamp(8.5rem, 16vw, 13rem)" />
    </div>
  );
}
