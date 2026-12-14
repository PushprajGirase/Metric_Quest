import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useGame } from '../../context/GameContext';
import { playCorrect, playWrong } from '../../utils/sounds';
import { trackEvent } from '../../utils/analytics';

// Simple inline bar chart component
function AnimatedBarChart() {
  const heights = useRef(
    Array.from({ length: 5 }, () => Math.floor(Math.random() * 121) + 60)
  );
  const colors = ['#6C5CE7', '#00B894', '#FDCB6E', '#E17055', '#48DBFB'];

  return (
    <div className="flex items-end gap-2 h-48 px-4 py-2">
      {heights.current.map((h, i) => (
        <motion.div
          key={i}
          className="flex-1 rounded-t-lg"
          style={{ backgroundColor: colors[i], minWidth: 24 }}
          initial={{ height: 0 }}
          animate={{ height: h }}
          transition={{ duration: 0.7, delay: i * 0.12, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}

function typeLabel(type) {
  if (!type) return null;
  const map = {
    vanity: { label: 'Vanity Metric', color: 'bg-pink-200 text-pink-800' },
    lagging: { label: 'Lagging Indicator', color: 'bg-yellow-200 text-yellow-800' },
    narrow: { label: 'Too Narrow', color: 'bg-blue-200 text-blue-800' },
  };
  return map[type] || { label: type, color: 'bg-gray-200 text-gray-700' };
}

export default function Level1NorthStar({ product, onComplete }) {
  const { dispatch } = useGame();

  const [options] = useState(() => {
    const arr = [...product.northStarOptions];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  });

  const [selected, setSelected] = useState(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [disabledCards, setDisabledCards] = useState([]);
  const [shakeCard, setShakeCard] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [showChart, setShowChart] = useState(false);
  const idleTimer = useRef(null);

  const resetIdle = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => {
      if (!selected) showHint();
    }, 30000);
  }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    dispatch({ type: 'SET_MITRA_SPEECH', payload: { text: `Let's find the North Star metric for ${product.name}!`, type: 'speech' } });
    dispatch({ type: 'SET_MITRA_STATE', payload: 'pointing' });
    trackEvent('level1_start', { product: product.id });
    resetIdle();
    return () => { if (idleTimer.current) clearTimeout(idleTimer.current); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const showHint = () => {
    if (hintUsed) return;
    setHintUsed(true);
    dispatch({ type: 'USE_HINT' });
    dispatch({ type: 'SET_MITRA_STATE', payload: 'thinking' });
    dispatch({ type: 'SET_MITRA_SPEECH', payload: { text: 'Think about what directly measures VALUE to users...', type: 'thought' } });
    trackEvent('level1_hint', { product: product.id });
  };

  const handleSelect = (option) => {
    if (selected || disabledCards.includes(option.metric)) return;
    resetIdle();

    if (option.correct) {
      setSelected(option);
      setShowChart(true);
      confetti({ particleCount: 100, spread: 70 });
      playCorrect();
      dispatch({ type: 'SET_MITRA_STATE', payload: 'happy' });
      dispatch({ type: 'SET_MITRA_SPEECH', payload: { text: option.feedback, type: 'excited' } });
      setFeedback({ text: option.feedback, correct: true });
      const score = Math.max(0, 100 - wrongAttempts * 20 - (hintUsed ? 25 : 0));
      trackEvent('level1_complete', { product: product.id, score, wrongAttempts });
      setTimeout(() => onComplete(score), 2500);
    } else {
      setShakeCard(option.metric);
      playWrong();
      dispatch({ type: 'SET_MITRA_STATE', payload: 'confused' });
      dispatch({ type: 'SET_MITRA_SPEECH', payload: { text: option.feedback, type: 'speech' } });
      setFeedback({ text: option.feedback, correct: false });
      setWrongAttempts(prev => prev + 1);
      setTimeout(() => {
        setShakeCard(null);
        setDisabledCards(prev => [...prev, option.metric]);
      }, 600);
      trackEvent('level1_wrong', { product: product.id, metric: option.metric });
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      {/* Product Info */}
      <div className="border-2 border-white/15 rounded-2xl shadow-[0_10px_28px_rgba(0,0,0,0.4)] bg-white text-gray-900 p-5">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">{product.icon}</span>
          <div>
            <h2 className="text-2xl font-bold font-[Fredoka_One] text-gray-900">{product.name}</h2>
            <p className="text-sm text-gray-600">{product.description}</p>
          </div>
        </div>
        <div className="mt-3 bg-[#F0EDFF] border-2 border-[#6C5CE7] rounded-xl p-3">
          <p className="text-sm font-bold text-[#6C5CE7]">🎯 Business Goal</p>
          <p className="text-sm text-gray-700 mt-1">{product.businessGoal}</p>
        </div>
      </div>

      {/* Animated Chart on correct answer */}
      <AnimatePresence>
        {showChart && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="border-2 border-emerald-400/50 rounded-2xl shadow-[0_10px_28px_rgba(16,185,129,0.25)] bg-white text-gray-900 overflow-hidden"
          >
            <p className="text-center text-xs font-bold text-gray-500 pt-3">📊 North Star Trending Up!</p>
            <AnimatedBarChart />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instructions */}
      <div className="text-center">
        <h3 className="text-xl font-bold font-[Fredoka_One] text-white">
          🌟 Pick the North Star Metric
        </h3>
        <p className="text-sm text-slate-300 mt-1">Choose the one metric that best captures the core value delivered to users</p>
      </div>

      {/* Options */}
      <div className="space-y-3">
        {options.map((option) => {
          const isDisabled = disabledCards.includes(option.metric);
          const isSelected = selected?.metric === option.metric;
          const isWrong = isDisabled && !isSelected;
          const isShaking = shakeCard === option.metric;
          const tag = typeLabel(option.type);

          return (
            <motion.button
              key={option.metric}
              onClick={() => handleSelect(option)}
              disabled={!!selected || isDisabled}
              animate={isShaking ? { x: [-10, 10, -10, 10, 0] } : {}}
              transition={{ duration: 0.4 }}
              className={[
                'w-full text-left p-4 rounded-2xl border-3 border-black shadow-[3px_3px_0_black] transition-all duration-200 relative',
                isSelected
                  ? 'bg-green-50 border-green-500 shadow-[3px_3px_0_#22c55e]'
                  : isWrong
                    ? 'bg-red-50 border-red-300 opacity-60 cursor-not-allowed'
                    : 'bg-white hover:bg-purple-50 hover:shadow-[5px_5px_0_black] cursor-pointer active:translate-y-[2px] active:shadow-[2px_2px_0_black]',
              ].join(' ')}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-gray-800">{option.metric}</span>
                {isSelected && <span className="text-green-500 text-xl flex-shrink-0">✅</span>}
                {isWrong && <span className="text-red-400 text-xl flex-shrink-0">❌</span>}
              </div>
              {/* Wrong type tag */}
              {isWrong && tag && (
                <span className={`inline-block mt-2 text-xs font-bold px-2 py-0.5 rounded-full border border-current ${tag.color}`}>
                  {tag.label}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Feedback */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            key={feedback.text}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`border-3 border-black rounded-2xl shadow-[4px_4px_0_black] p-4 ${feedback.correct ? 'bg-green-50' : 'bg-orange-50'}`}
          >
            <p className="text-sm font-semibold text-gray-800">
              {feedback.correct ? '✅ ' : '💡 '}
              {feedback.text}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Help button */}
      {!selected && (
        <div className="text-center">
          <button
            onClick={showHint}
            disabled={hintUsed}
            className={`px-5 py-2 rounded-full border-2 border-black font-bold text-sm shadow-[3px_3px_0_black] transition-all
              ${hintUsed ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-[#FDCB6E] hover:bg-yellow-300 active:translate-y-[2px] active:shadow-[1px_1px_0_black]'}`}
          >
            💡 {hintUsed ? 'Hint used' : 'Need a hint? (-25 pts)'}
          </button>
        </div>
      )}
    </div>
  );
}
