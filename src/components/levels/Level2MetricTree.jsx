import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../../context/GameContext';
import { playCorrect, playWrong, playClick } from '../../utils/sounds';
import { trackEvent } from '../../utils/analytics';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function MetricChip({ metric, isSelected, onSelect, onDragStartMetric, onDragEndMetric }) {
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', metric);
        e.dataTransfer.effectAllowed = 'move';
        onDragStartMetric(metric);
      }}
      onDragEnd={onDragEndMetric}
      onClick={() => {
        playClick();
        onSelect(metric);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(metric);
        }
      }}
      className={`rounded-full px-3.5 py-2 border-2 text-xs sm:text-sm font-bold select-none cursor-grab active:cursor-grabbing transition-all ${
        isSelected
          ? 'bg-emerald-400 text-slate-950 border-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.5)] scale-105'
          : 'bg-white text-gray-900 border-black shadow-[2px_2px_0_black] hover:bg-emerald-50'
      }`}
    >
      ⠿ {metric}
    </div>
  );
}

function CategoryZone({
  branch,
  placedMetrics,
  onDropMetric,
  shaking,
  hasSelectedChip,
  draggingMetric,
}) {
  const [isOver, setIsOver] = useState(false);

  const categoryPlaced = placedMetrics.filter((p) => p.category === branch.category);
  const isComplete = categoryPlaced.length === branch.metrics.length;

  return (
    <motion.div
      animate={shaking ? { x: [-6, 6, -6, 6, 0] } : {}}
      transition={{ duration: 0.35 }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (!isOver) setIsOver(true);
      }}
      onDragEnter={(e) => {
        e.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsOver(false);
        const dropped = e.dataTransfer.getData('text/plain') || draggingMetric;
        if (dropped) {
          onDropMetric(dropped, branch);
        }
      }}
      onClick={() => {
        if (hasSelectedChip && !isComplete) {
          onDropMetric(hasSelectedChip, branch);
        }
      }}
      className={[
        'rounded-2xl p-3.5 min-h-[96px] border-2 transition-all duration-200',
        isComplete
          ? 'bg-emerald-50 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
          : isOver
            ? 'bg-emerald-50 border-emerald-500 border-dashed scale-[1.02] shadow-[0_0_22px_rgba(16,185,129,0.3)]'
            : hasSelectedChip
              ? 'bg-white border-emerald-400 cursor-pointer ring-2 ring-emerald-400/40'
              : 'bg-white border-black shadow-[3px_3px_0_black]',
      ].join(' ')}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span
          className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-black text-gray-900 ${
            isComplete ? 'bg-emerald-300' : 'bg-[#FDCB6E]'
          }`}
        >
          {branch.category}
        </span>
        <span className="text-[11px] font-bold text-gray-500">
          {categoryPlaced.length}/{branch.metrics.length} {isComplete ? '✅' : ''}
        </span>
      </div>
      <p className="text-xs text-gray-600 mb-2.5">{branch.description}</p>

      <div className="flex flex-wrap gap-1.5 min-h-[28px]">
        {categoryPlaced.map((p) => (
          <motion.div
            key={p.metric}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-full px-2.5 py-1 bg-emerald-100 border border-emerald-500 text-xs font-bold text-emerald-900"
          >
            ✓ {p.metric}
          </motion.div>
        ))}
        {categoryPlaced.length === 0 && (
          <div className="text-xs text-gray-400 italic">
            {isOver
              ? 'Release to drop here...'
              : hasSelectedChip
                ? 'Click here to place selected metric'
                : 'Drag a metric here'}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function Level2MetricTree({ product, onComplete }) {
  const { dispatch } = useGame();
  const { metricTree } = product;

  const [allChips] = useState(() =>
    shuffle([
      ...metricTree.branches.flatMap((b) => b.metrics),
      ...metricTree.distractors,
    ])
  );

  const [placedMetrics, setPlacedMetrics] = useState([]);
  const [selectedChip, setSelectedChip] = useState(null);
  const [draggingMetric, setDraggingMetric] = useState(null);
  const [score, setScore] = useState(100);
  const [shakingCategory, setShakingCategory] = useState(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [completed, setCompleted] = useState(false);

  const totalCorrect = metricTree.branches.reduce((sum, b) => sum + b.metrics.length, 0);

  useEffect(() => {
    dispatch({
      type: 'SET_MITRA_SPEECH',
      payload: {
        text: `Build the metric tree for ${product.name}! Drag metrics (or tap one, then tap a category).`,
        type: 'speech',
      },
    });
    dispatch({ type: 'SET_MITRA_STATE', payload: 'pointing' });
    trackEvent('level2_start', { product: product.id });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!completed && placedMetrics.length === totalCorrect) {
      setCompleted(true);
      dispatch({ type: 'SET_MITRA_STATE', payload: 'happy' });
      dispatch({
        type: 'SET_MITRA_SPEECH',
        payload: { text: "Perfect! You've mapped the entire metric tree!", type: 'excited' },
      });
      trackEvent('level2_complete', { product: product.id, score, wrongAttempts });
      setTimeout(() => onComplete(score), 1600);
    }
  }, [placedMetrics, totalCorrect, completed, score, wrongAttempts]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDropMetric = useCallback(
    (metric, branch) => {
      if (!metric || completed) return;
      if (placedMetrics.some((p) => p.metric === metric)) return;

      setSelectedChip(null);
      setDraggingMetric(null);

      const isDistractor = metricTree.distractors.includes(metric);
      const belongsToThisBranch = branch.metrics.includes(metric);
      const belongsToAnyBranch = metricTree.branches.some((b) => b.metrics.includes(metric));

      if (belongsToThisBranch) {
        setPlacedMetrics((prev) => [...prev, { metric, category: branch.category }]);
        playCorrect();
        dispatch({ type: 'SET_MITRA_STATE', payload: 'happy' });
        dispatch({
          type: 'SET_MITRA_SPEECH',
          payload: { text: `Great! "${metric}" belongs to ${branch.category}!`, type: 'excited' },
        });
        setFeedback({ text: `✅ "${metric}" → ${branch.category}`, correct: true });
        trackEvent('level2_correct', { product: product.id, metric, category: branch.category });
      } else if (isDistractor) {
        setShakingCategory(branch.category);
        playWrong();
        setScore((prev) => Math.max(0, prev - 5));
        setWrongAttempts((prev) => prev + 1);
        dispatch({ type: 'SET_MITRA_STATE', payload: 'confused' });
        dispatch({
          type: 'SET_MITRA_SPEECH',
          payload: { text: "That's a distractor — not a core product metric!", type: 'speech' },
        });
        setFeedback({
          text: `❌ "${metric}" is a distractor — not part of the metric tree!`,
          correct: false,
        });
        setTimeout(() => setShakingCategory(null), 500);
        trackEvent('level2_distractor', { product: product.id, metric });
      } else if (belongsToAnyBranch) {
        setShakingCategory(branch.category);
        playWrong();
        setScore((prev) => Math.max(0, prev - 5));
        setWrongAttempts((prev) => prev + 1);
        dispatch({ type: 'SET_MITRA_STATE', payload: 'confused' });
        dispatch({
          type: 'SET_MITRA_SPEECH',
          payload: { text: `Close! Think about what ${branch.category} means...`, type: 'speech' },
        });
        setFeedback({
          text: `❌ "${metric}" doesn't belong in ${branch.category}. Try another branch!`,
          correct: false,
        });
        setTimeout(() => setShakingCategory(null), 500);
        trackEvent('level2_wrong_category', { product: product.id, metric, category: branch.category });
      }
    },
    [placedMetrics, metricTree, dispatch, completed, product.id]
  );

  const placedKeys = new Set(placedMetrics.map((p) => p.metric));
  const remainingChips = allChips.filter((m) => !placedKeys.has(m));

  const showHint = () => {
    if (hintUsed) return;
    setHintUsed(true);
    dispatch({ type: 'USE_HINT' });
    dispatch({ type: 'SET_MITRA_STATE', payload: 'thinking' });
    dispatch({
      type: 'SET_MITRA_SPEECH',
      payload: {
        text: 'Activation = first value, Frequency = repeat usage, Retention = staying over time, Monetization = revenue!',
        type: 'thought',
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 space-y-4">
      {/* North Star at top */}
      <div className="text-center">
        <div className="inline-block border-2 border-emerald-400/50 rounded-2xl shadow-[0_0_24px_rgba(16,185,129,0.25)] bg-gradient-to-r from-[#6C5CE7] to-emerald-500 text-white px-5 py-2.5">
          <p className="text-[11px] font-extrabold opacity-90 uppercase tracking-wider mb-0.5">
            ⭐ North Star Metric
          </p>
          <p className="text-base sm:text-lg font-extrabold">{metricTree.northStar}</p>
        </div>
        <div className="flex justify-center">
          <div className="w-0.5 h-4 bg-emerald-400/70" />
        </div>
      </div>

      {/* Instructions */}
      <div className="text-center">
        <h3 className="text-lg font-extrabold text-white">🌳 Build the Metric Tree</h3>
        <p className="text-xs sm:text-sm text-slate-300">
          Drag a metric chip into a category below — or click a chip, then click a category!
        </p>
      </div>

      {/* Category drop zones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {metricTree.branches.map((branch) => (
          <CategoryZone
            key={branch.category}
            branch={branch}
            placedMetrics={placedMetrics}
            onDropMetric={handleDropMetric}
            shaking={shakingCategory === branch.category}
            hasSelectedChip={selectedChip}
            draggingMetric={draggingMetric}
          />
        ))}
      </div>

      {/* Feedback */}
      <AnimatePresence mode="wait">
        {feedback && (
          <motion.div
            key={feedback.text}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`border-2 rounded-xl p-3 text-sm font-bold text-gray-900 ${
              feedback.correct ? 'bg-emerald-100 border-emerald-500' : 'bg-amber-100 border-amber-500'
            }`}
          >
            {feedback.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Score */}
      <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-4 py-2">
        <span className="text-sm font-bold text-slate-200">
          Score: <span className="text-emerald-400">{score}</span>
          {wrongAttempts > 0 && <span className="text-rose-400 ml-2">(-{wrongAttempts * 5} pts)</span>}
        </span>
        <span className="text-sm font-bold text-slate-200">
          Placed: <span className="text-emerald-400">{placedMetrics.length}</span> / {totalCorrect}
        </span>
      </div>

      {/* Chip pool */}
      <div className="border border-white/15 rounded-2xl bg-[#0F172A]/85 backdrop-blur-md p-4">
        <p className="text-xs font-extrabold text-emerald-300 mb-2.5 uppercase tracking-wider">
          📦 Available Metrics — Drag or Tap to Select
        </p>
        <div className="flex flex-wrap gap-2 min-h-[42px]">
          {remainingChips.map((metric) => (
            <MetricChip
              key={metric}
              metric={metric}
              isSelected={selectedChip === metric}
              onSelect={(m) => setSelectedChip((prev) => (prev === m ? null : m))}
              onDragStartMetric={(m) => setDraggingMetric(m)}
              onDragEndMetric={() => setDraggingMetric(null)}
            />
          ))}
          {remainingChips.length === 0 && (
            <p className="text-sm text-emerald-400 font-bold">🎉 All metrics placed!</p>
          )}
        </div>
      </div>

      {/* Hint button */}
      {!completed && (
        <div className="text-center">
          <button
            onClick={showHint}
            disabled={hintUsed}
            className={`px-4 py-2 rounded-full border-2 border-black font-bold text-xs shadow-[2px_2px_0_black] transition-all cursor-pointer ${
              hintUsed
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-[#FDCB6E] text-gray-900 hover:bg-yellow-300'
            }`}
          >
            💡 {hintUsed ? 'Hint used' : 'Need a hint? (-25 pts)'}
          </button>
        </div>
      )}
    </div>
  );
}
