import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import products from '../data/products.json';
import PageTransition from '../components/ui/PageTransition';
import { trackEvent } from '../utils/analytics';
import { playClick } from '../utils/sounds';

import Level1NorthStar from '../components/levels/Level1NorthStar';
import Level2MetricTree from '../components/levels/Level2MetricTree';
import Level3Guardrails from '../components/levels/Level3Guardrails';
import Level4Diagnose from '../components/levels/Level4Diagnose';
import Level5AI from '../components/levels/Level5AI';
import LevelComplete from '../components/levels/LevelComplete';

const LEVEL_TITLES = {
  1: 'Pick the North Star',
  2: 'Build the Metric Tree',
  3: 'Guardrail Metrics',
  4: 'Diagnose a Metric Drop',
  5: 'AI Mode',
};

const LEVEL_COMPONENTS = {
  1: Level1NorthStar,
  2: Level2MetricTree,
  3: Level3Guardrails,
  4: Level4Diagnose,
  5: Level5AI,
};

export default function GameLevel() {
  const { productId, levelNum } = useParams();
  const navigate = useNavigate();
  const { state, dispatch, isLevelUnlocked, getLevelScore } = useGame();

  const levelNumber = parseInt(levelNum, 10);
  const product = products.find((p) => p.id === productId);

  const [showComplete, setShowComplete] = useState(false);
  const [levelScore, setLevelScore] = useState(0);

  useEffect(() => {
    if (!product || !isLevelUnlocked(productId, levelNumber)) {
      navigate('/');
    }
  }, [product, productId, levelNumber, isLevelUnlocked, navigate]);

  useEffect(() => {
    if (product) {
      trackEvent('level_started', { productId, levelNum: levelNumber });
      dispatch({ type: 'START_LEVEL', payload: { productId, levelNum: levelNumber } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, levelNumber]);

  const handleComplete = (score) => {
    dispatch({
      type: 'COMPLETE_LEVEL',
      payload: { productId, levelNum: levelNumber, score },
    });
    trackEvent('level_completed', { productId, levelNum: levelNumber, score });
    setLevelScore(score);
    setShowComplete(true);
  };

  const handleNext = () => {
    setShowComplete(false);
    const nextLevel = levelNumber + 1;
    if (nextLevel <= 5 && isLevelUnlocked(productId, nextLevel)) {
      navigate(`/level/${productId}/${nextLevel}`);
    } else {
      navigate('/');
    }
  };

  if (!product) return null;

  const LevelComponent = LEVEL_COMPONENTS[levelNumber];
  const title = LEVEL_TITLES[levelNumber] ?? `Level ${levelNumber}`;
  const currentBest = getLevelScore(productId, levelNumber);

  return (
    <PageTransition className="min-h-screen flex flex-col">
      {/* ── Sleek Glass Header bar ── */}
      <header className="sticky top-0 z-30 bg-[#080E18]/85 backdrop-blur-xl border-b border-white/10 flex items-center gap-3 px-4 py-3">
        <motion.button
          className="min-h-10 min-w-10 px-3 flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-white font-bold text-lg cursor-pointer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => { playClick(); navigate('/'); }}
          aria-label="Back to home"
        >
          ←
        </motion.button>

        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <span className="text-2xl flex-shrink-0">{product.icon}</span>
          <div className="min-w-0">
            <p className="text-xs text-emerald-400 font-bold uppercase tracking-wider truncate">
              {product.name} • Level {levelNumber}
            </p>
            <p className="text-sm font-extrabold text-white truncate">{title}</p>
          </div>
        </div>

        <div className="flex-shrink-0 px-3.5 py-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 font-extrabold text-sm text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.2)]">
          ✨ {state.score}
        </div>
      </header>

      {/* ── Level content ── */}
      <main className="flex-1 overflow-y-auto pb-28">
        {LevelComponent ? (
          <LevelComponent product={product} onComplete={handleComplete} />
        ) : (
          <div className="flex flex-col items-center justify-center h-64 gap-4 text-slate-400 p-8">
            <span className="text-5xl">🚧</span>
            <p className="text-lg font-bold text-center">
              Level {levelNumber} is coming soon!
            </p>
          </div>
        )}
      </main>

      {showComplete && (
        <LevelComplete
          score={levelScore}
          product={product}
          levelNum={levelNumber}
          previousBest={currentBest}
          onNext={handleNext}
          onHome={() => navigate('/')}
        />
      )}
    </PageTransition>
  );
}
