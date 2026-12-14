import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import PageTransition from '../components/ui/PageTransition';
import Badge from '../components/ui/Badge';
import ShareCard from '../components/ui/ShareCard';
import { playClick, playConfetti } from '../utils/sounds';
import { trackEvent } from '../utils/analytics';

const ALL_BADGES = [
  { id: 'first_step', name: 'First Step', icon: '🥇', description: 'Complete your first level' },
  { id: 'high_five', name: 'High Five', icon: '🖐️', description: 'Complete 5 levels' },
  { id: 'perfect_score', name: 'Perfect Score', icon: '💯', description: 'Score 100 on any level' },
  { id: 'streak_3', name: 'On Fire', icon: '🔥', description: 'Reach a 3-answer streak' },
  { id: 'streak_5', name: 'Unstoppable', icon: '⚡', description: 'Reach a 5-answer streak' },
  { id: 'ten_levels', name: 'Decathlon', icon: '🏅', description: 'Complete 10 levels' },
  { id: 'no_hints', name: 'No Help Needed', icon: '🧠', description: 'Complete a level without hints' },
  { id: 'all_products', name: 'Explorer', icon: '🌍', description: 'Play 3 different products' },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 22 } },
};

export default function Results() {
  const navigate = useNavigate();
  const { state, getTotalScore } = useGame();

  const totalScore = getTotalScore();
  const levelsCompleted = Object.keys(state.completedLevels).length;
  const earnedBadgeIds = new Set(state.badges.map((b) => b.id));

  useEffect(() => {
    playConfetti();
    trackEvent('results_viewed', { totalScore, levelsCompleted, badges: state.badges.length });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <PageTransition className="min-h-screen pb-16">
      <header className="bg-[#080E18]/80 backdrop-blur-xl border-b border-white/10 pt-6 pb-4 px-4 text-center">
        <motion.h1
          className="text-3xl font-black bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent"
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 18 }}
        >
          🏆 Your Results
        </motion.h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-300 font-semibold">
          Here&apos;s how far you&apos;ve come on your metric journey
        </p>
      </header>

      <motion.div
        className="max-w-3xl mx-auto px-4 mt-5 flex flex-col gap-5"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: '✨', label: 'Total Score', value: totalScore },
              { icon: '📊', label: 'Levels Done', value: `${levelsCompleted}/25` },
              { icon: '🔥', label: 'Best Streak', value: state.bestStreak },
            ].map(({ icon, label, value }) => (
              <div
                key={label}
                className="bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-xl p-3 text-center shadow-[0_6px_18px_rgba(0,0,0,0.3)]"
              >
                <div className="text-xl">{icon}</div>
                <div className="text-lg font-extrabold text-emerald-400">{value}</div>
                <div className="text-[11px] text-slate-400 font-semibold">{label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="flex justify-center">
          <ShareCard
            score={totalScore}
            streak={state.bestStreak}
            badges={state.badges}
            levelsCompleted={levelsCompleted}
          />
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="bg-[#0F172A]/85 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-[0_10px_28px_rgba(0,0,0,0.4)]"
        >
          <h2 className="text-lg font-extrabold text-white mb-4 flex items-center gap-2">
            🏅 Badge Collection
            <span className="ml-auto text-sm font-bold text-emerald-400">
              {earnedBadgeIds.size}/{ALL_BADGES.length} earned
            </span>
          </h2>
          <div className="grid grid-cols-4 gap-4 justify-items-center">
            {ALL_BADGES.map((badge, i) => {
              const earned = earnedBadgeIds.has(badge.id);
              return (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.05 * i, type: 'spring', stiffness: 300, damping: 18 }}
                >
                  <Badge
                    name={badge.name}
                    icon={badge.icon}
                    earned={earned}
                    description={badge.description}
                  />
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-3">
          <motion.button
            className="flex-1 flex items-center justify-center gap-2 min-h-11 px-6 py-3 bg-white/[0.06] border border-white/15 rounded-xl font-bold text-white cursor-pointer"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => { playClick(); navigate('/'); }}
          >
            ← Back to Home
          </motion.button>

          <motion.button
            className="flex-1 flex items-center justify-center gap-2 min-h-11 px-6 py-3 bg-emerald-400 text-slate-950 rounded-xl font-extrabold shadow-[0_0_20px_rgba(16,185,129,0.35)] cursor-pointer"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              playClick();
              trackEvent('share_clicked', { from: 'results' });
              const url = window.location.origin;
              if (navigator.share) {
                navigator.share({
                  title: 'Metric Quest Results',
                  text: `I scored ${totalScore} points and earned ${earnedBadgeIds.size} badges on Metric Quest!`,
                  url,
                }).catch(() => {});
              } else {
                navigator.clipboard?.writeText(
                  `I scored ${totalScore} points on Metric Quest! 📊 ${url}`
                ).then(() => alert('Link copied!')).catch(() => {});
              }
            }}
          >
            📤 Share Results
          </motion.button>
        </motion.div>
      </motion.div>
    </PageTransition>
  );
}
