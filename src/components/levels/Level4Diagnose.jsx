import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useGame } from '../../context/GameContext';
import { trackEvent } from '../../utils/analytics';
import { playCorrect, playWrong, playLevelComplete } from '../../utils/sounds';

// Generate 30 data points: first 20 stable ~1000, last 10 dropping by dropPercent
function generateLineData(dropPercent) {
  const data = [];
  for (let i = 0; i < 30; i++) {
    const day = i + 1;
    if (i < 20) {
      // Stable around 1000 with slight noise
      const noise = Math.floor(Math.random() * 60) - 30;
      data.push({ day: `D${day}`, value: 1000 + noise });
    } else {
      // Progressive drop
      const fraction = (i - 19) / 10; // 0.1 → 1.0
      const drop = (dropPercent / 100) * fraction;
      const noise = Math.floor(Math.random() * 30) - 15;
      data.push({ day: `D${day}`, value: Math.round(1000 * (1 - drop) + noise) });
    }
  }
  return data;
}

function getBarColor(change, productColor) {
  if (change >= 0) return '#00B894';          // green for positive
  if (change >= -15) return '#FDCB6E';        // yellow for small drops
  return '#E17055';                           // red for big drops
}

export default function Level4Diagnose({ product, onComplete }) {
  const { dispatch } = useGame();
  const metricDrop = product.metricDrop;

  const [lineData] = useState(() => generateLineData(metricDrop.dropPercent));
  const [selectedSegment, setSelectedSegment] = useState(0);
  const [clickCount, setClickCount] = useState(0);
  const [foundClues, setFoundClues] = useState(new Set());
  const [highlightedBars, setHighlightedBars] = useState(new Set());
  const [showRootCause, setShowRootCause] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [completed, setCompleted] = useState(false);

  // Count how many segments have an isClue option
  const totalClues = metricDrop.segments.filter(seg =>
    seg.options.some(o => o.isClue)
  ).length;

  const setMitraSpeech = useCallback((text, type = 'speech') => {
    dispatch({ type: 'SET_MITRA_SPEECH', payload: { text, type } });
  }, [dispatch]);

  const handleBarClick = useCallback((segmentIndex, option) => {
    if (completed) return;
    const newClickCount = clickCount + 1;
    setClickCount(newClickCount);
    trackEvent('level4_bar_click', {
      product: product.id,
      segment: metricDrop.segments[segmentIndex].name,
      option: option.value,
      isClue: option.isClue,
    });

    if (option.isClue) {
      playCorrect();
      const segName = metricDrop.segments[segmentIndex].name;
      const barKey = `${segmentIndex}-${option.value}`;
      setHighlightedBars(prev => new Set([...prev, barKey]));
      const newFoundClues = new Set([...foundClues, segName]);
      setFoundClues(newFoundClues);
      setMitraSpeech(option.detail || `Great find! That's a clue in ${segName}!`, 'excited');
      dispatch({ type: 'SET_MITRA_STATE', payload: 'happy' });

      // Check if all clues found
      if (newFoundClues.size >= totalClues) {
        setTimeout(() => {
          const efficiencyScore = Math.min(100, Math.round((metricDrop.optimalClicks / newClickCount) * 100));
          setShowRootCause(true);
          playLevelComplete();
          dispatch({ type: 'SET_MITRA_STATE', payload: 'happy' });
          setMitraSpeech(`Amazing detective work! You found the root cause! Efficiency: ${efficiencyScore}%`, 'excited');
          dispatch({
            type: 'ADD_EVENT',
            payload: { type: 'level4_complete', product: product.id, score: efficiencyScore, clicks: newClickCount },
          });
          setCompleted(true);
          setTimeout(() => onComplete(efficiencyScore), 2000);
        }, 800);
      }
    } else {
      playWrong();
      setShaking(true);
      setTimeout(() => setShaking(false), 600);
      setMitraSpeech("That's relatively stable. Look for bigger drops.", 'thought');
      dispatch({ type: 'SET_MITRA_STATE', payload: 'confused' });
    }
  }, [clickCount, foundClues, totalClues, completed, dispatch, metricDrop, product.id, setMitraSpeech, onComplete]);

  const currentSegment = metricDrop.segments[selectedSegment];
  const efficiencyScore = clickCount > 0
    ? Math.min(100, Math.round((metricDrop.optimalClicks / clickCount) * 100))
    : 100;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Dashboard Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-3 border-black rounded-2xl shadow-[4px_4px_0_black] bg-white p-5"
        style={{ borderColor: 'black' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-3xl">{product.icon}</span>
              <h2 className="text-2xl font-black" style={{ fontFamily: 'Fredoka One, cursive' }}>
                {product.name}
              </h2>
            </div>
            <p className="text-gray-600 font-semibold">{metricDrop.metric}</p>
          </div>
          <div
            className="border-3 border-black rounded-xl px-4 py-2 shadow-[3px_3px_0_black] text-white font-black text-lg"
            style={{ backgroundColor: '#E17055' }}
          >
            ⬇️ {metricDrop.dropPercent}% in {metricDrop.timeframe}
          </div>
        </div>
      </motion.div>

      {/* Mitra Warning */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="border-3 border-black rounded-2xl shadow-[4px_4px_0_black] bg-[#FDCB6E] p-4 flex items-center gap-3"
      >
        <span className="text-3xl">🕵️</span>
        <div>
          <p className="font-black text-black" style={{ fontFamily: 'Fredoka One, cursive' }}>
            Something's wrong! Let's investigate like a PM detective!
          </p>
          <p className="text-sm text-gray-700">
            Click on bars to find clues. Find all {totalClues} clues to reveal the root cause!
          </p>
        </div>
      </motion.div>

      {/* Line Chart */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
        className={`border-3 border-black rounded-2xl shadow-[4px_4px_0_black] bg-white p-5 ${shaking ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}
        style={shaking ? { animation: 'shake 0.5s ease-in-out' } : {}}
      >
        <style>{`
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-6px); }
            20%, 40%, 60%, 80% { transform: translateX(6px); }
          }
        `}</style>

        <h3 className="font-black text-lg mb-3" style={{ fontFamily: 'Fredoka One, cursive' }}>
          📈 {metricDrop.metric} — Last 30 Days
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={lineData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis dataKey="day" tick={{ fontSize: 10 }} interval={4} />
            <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{ border: '2px solid black', borderRadius: 8, fontWeight: 'bold' }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={product.color}
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5, fill: product.color }}
            />
          </LineChart>
        </ResponsiveContainer>

        {/* Progress tracker */}
        <div className="mt-3 flex items-center gap-4 text-sm">
          <span className="font-semibold text-gray-600">
            🔍 Clues found: <strong>{foundClues.size}/{totalClues}</strong>
          </span>
          <span className="font-semibold text-gray-600">
            🖱️ Clicks: <strong>{clickCount}</strong>
          </span>
          <span className="font-semibold text-gray-600">
            ⚡ Efficiency: <strong>{efficiencyScore}%</strong>
          </span>
        </div>
      </motion.div>

      {/* Segment Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="border-3 border-black rounded-2xl shadow-[4px_4px_0_black] bg-white p-5"
      >
        <h3 className="font-black text-lg mb-4" style={{ fontFamily: 'Fredoka One, cursive' }}>
          🔬 Segment Analysis
        </h3>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          {metricDrop.segments.map((seg, idx) => {
            const hasClue = seg.options.some(o => o.isClue && highlightedBars.has(`${idx}-${o.value}`));
            return (
              <button
                key={seg.name}
                onClick={() => {
                  setSelectedSegment(idx);
                  playClick?.();
                }}
                className={`px-4 py-2 rounded-xl border-2 border-black font-bold transition-all shadow-[2px_2px_0_black] active:translate-y-[2px] active:shadow-none ${
                  selectedSegment === idx
                    ? 'text-white'
                    : 'bg-white text-black hover:bg-gray-50'
                }`}
                style={selectedSegment === idx ? { backgroundColor: product.color } : {}}
              >
                {hasClue ? '✅ ' : ''}{seg.name}
              </button>
            );
          })}
        </div>

        {/* Bar Chart */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedSegment}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-sm text-gray-500 mb-2 font-semibold">
              Click on bars to investigate! 🔍
            </p>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={currentSegment.options.map(opt => ({
                  name: opt.value,
                  change: opt.change,
                  option: opt,
                }))}
                onClick={(data) => {
                  if (data && data.activePayload) {
                    const opt = data.activePayload[0].payload.option;
                    handleBarClick(selectedSegment, opt);
                  }
                }}
                style={{ cursor: 'pointer' }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 'bold' }} />
                <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Change']}
                  contentStyle={{ border: '2px solid black', borderRadius: 8, fontWeight: 'bold' }}
                />
                <Bar dataKey="change" radius={[6, 6, 0, 0]}>
                  {currentSegment.options.map((opt, index) => {
                    const barKey = `${selectedSegment}-${opt.value}`;
                    const isHighlighted = highlightedBars.has(barKey);
                    return (
                      <Cell
                        key={`cell-${index}`}
                        fill={isHighlighted ? '#6C5CE7' : getBarColor(opt.change, product.color)}
                        stroke={isHighlighted ? '#000' : 'transparent'}
                        strokeWidth={isHighlighted ? 2 : 0}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>

            {/* Highlighted clue details */}
            {currentSegment.options.map((opt) => {
              const barKey = `${selectedSegment}-${opt.value}`;
              if (!highlightedBars.has(barKey) || !opt.detail) return null;
              return (
                <motion.div
                  key={barKey}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3 border-2 border-[#6C5CE7] bg-purple-50 rounded-xl p-3"
                >
                  <p className="font-bold text-purple-800">
                    🔍 <strong>{opt.value}:</strong> {opt.detail}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Root Cause Reveal */}
      <AnimatePresence>
        {showRootCause && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="border-3 border-black rounded-2xl shadow-[6px_6px_0_black] bg-gradient-to-br from-purple-500 to-indigo-600 p-6 text-white"
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">🎯</span>
              <h3 className="text-2xl font-black" style={{ fontFamily: 'Fredoka One, cursive' }}>
                Root Cause Found!
              </h3>
            </div>
            <p className="text-lg leading-relaxed font-semibold mb-4">
              {metricDrop.rootCause}
            </p>
            <div className="bg-white/20 rounded-xl p-4 flex items-center gap-4">
              <div className="text-center">
                <div className="text-4xl font-black">{efficiencyScore}%</div>
                <div className="text-sm font-semibold">Efficiency</div>
              </div>
              <div>
                <p className="font-bold">
                  You used {clickCount} clicks vs optimal {metricDrop.optimalClicks} clicks
                </p>
                <p className="text-sm opacity-80">
                  {efficiencyScore >= 90
                    ? '🏆 Perfect detective work!'
                    : efficiencyScore >= 70
                    ? '⭐ Great investigation!'
                    : '👍 Good effort! Try to find clues faster next time.'}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
