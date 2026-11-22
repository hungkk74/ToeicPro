'use client';

import dynamic from 'next/dynamic';

// Rendered only in the browser: the server sends the empty card shell (sized in HomeHero), and the mascot,
// streak and leaderboard arrive as a separate chunk after hydration, keeping SSR and the initial bundle light.
const HeroAchievements = dynamic(() => import('./HeroAchievementsContent'), {
  ssr: false,
  loading: () => null,
});

export default HeroAchievements;
