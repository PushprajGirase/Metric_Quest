import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import products from '../data/products.json';
import ProductCard from '../components/ui/ProductCard';
import LevelMap from '../components/ui/LevelMap';
import PageTransition from '../components/ui/PageTransition';
import { playClick } from '../utils/sounds';
import { trackEvent } from '../utils/analytics';

const NAV_SHORTCUTS = [
  { label: 'Home', icon: '🏠', level: null },
  { label: 'North Star', icon: '⭐', level: 1 },
  { label: 'Tree', icon: '🌳', level: 2 },
  { label: 'Guardrails', icon: '🛡️', level: 3 },
  { label: 'Diagnose', icon: '📉', level: 4 },
  { label: 'AI Mode', icon: '🤖', level: 5 },
];

export default function HomeScreen() {
  const navigate = useNavigate();
  const { state, dispatch, getTotalScore, getProductProgress, isLevelUnlocked } = useGame();
  const [selectedProduct, setSelectedProduct] = useState(products[0]);

  const totalScore = getTotalScore();
  const levelsCompleted = Object.keys(state.completedLevels).length;

  const handleProductClick = (product) => {
    playClick();
    trackEvent('product_selected', { productId: product.id });
    setSelectedProduct((prev) => (prev?.id === product.id ? null : product));
  };

  const handleLevelSelect = (levelNum) => {
    if (!selectedProduct) return;
    navigate(`/level/${selectedProduct.id}/${levelNum}`);
  };

  const handleQuickNav = (item) => {
    playClick();
    if (!item.level) return;
    const target = selectedProduct || products[0];
    if (isLevelUnlocked(target.id, item.level)) {
      navigate(`/level/${target.id}/${item.level}`);
    } else {
      setSelectedProduct(target);
      document.getElementById('missions-section')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleReset = () => {
    if (window.confirm('Reset all progress? This cannot be undone.')) {
      dispatch({ type: 'RESET_PROGRESS' });
      setSelectedProduct(products[0]);
      trackEvent('progress_reset', {});
    }
  };

  return (
    <PageTransition className="min-h-screen pb-20">
      {/* ── Sleek Glassmorphic Top Navbar ── */}
      <nav className="sticky top-0 z-40 bg-[#080E18]/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-base shadow-[0_0_12px_rgba(16,185,129,0.25)]">
              📊
            </div>
            <span className="text-base font-extrabold tracking-tight text-emerald-400">
              Metric Quest
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-1 bg-white/[0.04] border border-white/10 rounded-xl p-1">
            {NAV_SHORTCUTS.map((item, idx) => {
              const isHome = idx === 0;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleQuickNav(item)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${isHome
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playClick();
                navigate('/results');
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/40 hover:bg-emerald-500/20 cursor-pointer"
            >
              🏆 Results
            </button>
            <button
              type="button"
              onClick={() => handleQuickNav({ level: 1 })}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 shadow-[0_0_14px_rgba(52,211,153,0.3)] cursor-pointer"
            >
              ▶ Play Now
            </button>
          </div>
        </div>
      </nav>

      {/* ── Compact Hero Section (fits cleanly on 100% laptop screen) ── */}
      <section className="relative overflow-hidden pt-6 pb-5 px-4 text-center">
        <motion.div
          className="pointer-events-none absolute top-2 left-1/4 w-56 h-56 rounded-full bg-emerald-500/15 blur-3xl"
          animate={{ scale: [1, 1.1, 1], opacity: [0.35, 0.5, 0.35] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="pointer-events-none absolute top-4 right-1/4 w-56 h-56 rounded-full bg-indigo-500/15 blur-3xl"
          animate={{ scale: [1.1, 1, 1.1], opacity: [0.3, 0.45, 0.3] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="relative z-10 max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1 mb-3 rounded-full bg-emerald-500/10 border border-emerald-400/35 text-emerald-300 text-xs font-bold"
          >
            <span>🤖</span>
            <span>AI-Powered Product Metrics</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-3xl sm:text-4xl font-black tracking-tight leading-[1.12]"
          >
            <span className="block bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent">
              Metric Quest
            </span>
            <span className="block text-white mt-0.5 text-2xl sm:text-3xl">
              Product Analytics Arena
            </span>
          </motion.h1>

          <p className="mt-2.5 max-w-lg mx-auto text-xs sm:text-sm text-slate-300 font-medium">
            Master North Star metrics, metric trees, guardrails, and diagnostics across 5 real products.
          </p>

          {/* 3 Compact Stat Cards */}
          <div className="mt-4 max-w-md mx-auto grid grid-cols-3 gap-2.5">
            {[
              { label: 'Total Score', value: `${totalScore}` },
              { label: 'Active Streak', value: `${state.streak}🔥` },
              { label: 'Levels Done', value: `${levelsCompleted}/25` },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + idx * 0.06 }}
                whileHover={{ y: -2, borderColor: 'rgba(52, 211, 153, 0.45)' }}
                className="bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-xl py-2.5 px-2 shadow-[0_6px_18px_rgba(0,0,0,0.3)]"
              >
                <div className="text-xl sm:text-2xl font-black text-emerald-400">
                  {stat.value}
                </div>
                <div className="text-[11px] text-slate-400 font-semibold">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Product Missions Grid ── */}
      <section id="missions-section" className="max-w-5xl mx-auto px-4 mt-2">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-extrabold text-white">Choose a Product Mission</h2>
            <p className="text-xs text-slate-400">Click any product to play levels 1–5</p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-400/30">
            🏆 {state.badges.length} Badges
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {products.map((product, idx) => {
            const isExpanded = selectedProduct?.id === product.id;
            const progress = getProductProgress(product.id);
            return (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <ProductCard
                  product={product}
                  progress={progress}
                  onClick={() => handleProductClick(product)}
                  isExpanded={isExpanded}
                />

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      key="levelmap"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="bg-[#0D1524]/95 backdrop-blur-md border border-white/12 border-t-0 rounded-b-2xl -mt-1 pt-2 shadow-[0_12px_28px_rgba(0,0,0,0.45)]">
                        <LevelMap
                          product={product}
                          onSelectLevel={handleLevelSelect}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── Bottom Actions ── */}
      <div className="max-w-5xl mx-auto px-4 mt-8 flex flex-col items-center gap-2">
        {levelsCompleted > 0 && (
          <motion.button
            className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 text-sm font-extrabold rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] min-h-10 cursor-pointer"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              playClick();
              navigate('/results');
            }}
          >
            📈 View My Results &amp; Share Card
          </motion.button>
        )}

        <button
          onClick={handleReset}
          className="text-xs text-slate-500 hover:text-rose-400 font-semibold underline transition-colors min-h-9 px-4 cursor-pointer"
        >
          Reset Progress
        </button>
      </div>
    </PageTransition>
  );
}
