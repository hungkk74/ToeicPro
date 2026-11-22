import OwlLatestResult from '@/components/mascot/OwlLatestResult';
import AchievementCarousel from './AchievementCarousel';
import type { ExamMetaMap } from '@/hooks/useLatestResult';

export default function HeroAchievementsContent({ examMeta }: { examMeta: ExamMetaMap }) {
  return (
    <div className="hero-achievements-in flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
      <OwlLatestResult examMeta={examMeta} owlSize="clamp(8.5rem, 16vw, 13rem)" />
      <AchievementCarousel className="w-full min-w-0 flex-1 sm:border-l sm:border-slate-200 sm:pl-8" />
    </div>
  );
}
