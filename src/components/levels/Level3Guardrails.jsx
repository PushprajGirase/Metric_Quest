import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useGame } from '../../context/GameContext';
import { playCorrect, playWrong, playLevelComplete } from '../../utils/sounds';
import { trackEvent } from '../../utils/analytics';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function dangerColor(pct) {
  if (pct > 70) return '#E17055';
  if (pct > 40) return '#FDCB6E';
  return '#00B894';
}

export default function Level3Guardrails({ product, onComplete }) {
  const { dispatch } = useGame();
  const { guardrails } = product;

  const [options] = useState(() =>
    shuffle([...guardrails.correctGuardrails, ...guardrails.wrongGuardrails])
  );

  const [selectedCorrect, setSelectedCorrect] = useState([]); // array of metric strings
  const [wrongCards, setWrongCards] = useState([]); // disabled wrong ones
  const [shakeCard, setShakeCard] = useState(null);
  const [dangerPct, setDangerPct] = useState(100);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [completed, setCompleted] = useState(false);
  const [revealHidden, setRevealHidden] = useState(false);

  useEffect(() => {
    dispatch({ type: 'SET_MITRA_SPEECH', payload: { text: 'Growth looks amazing... but is everything really okay?', type: 'excited' } });
    dispatch({ type: 'SET_MITRA_STATE', payload: 'thinking' });
    trackEvent('level3_start', { product: product.id });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCardClick = (option) => {
    if (completed) return;
    if (selectedCorrect.includes(option.metric) || wrongCards.includes(option.metric)) return;

    const isCorrect = guardrails.correctGuardrails.some(g => g.metric === option.metric);

    if (isCorrect) {
      const newCorrect = [...selectedCorrect, option.metric];
      setSelectedCorrect(newCorrect);
      const newDanger = Math.max(0, 100 - newCorrect.length * Math.ceil(100 / guardrails.correctGuardrails.length));
      setDangerPct(newDanger);
      playCorrect();
      dispatch({ type: 'SET_MITRA_STATE', payload: 'happy' });
      dispatch({ type: 'SET_MITRA_SPEECH', payload: { text: option.why, type: 'speech' } });
      setFeedback({ text: `✅ ${option.metric}: ${option.why}`, correct: true });
      trackEvent('level3_correct', { product: product.id, metric: option.metric });

      if (newCorrect.length === guardrails.correctGuardrails.length) {
        setCompleted(true);
        setDangerPct(0);
        playLevelComplete();
        confetti({ particleCount: 150, spread: 120, startVelocity: 45, origin: { y: 0.4 } });
        setTimeout(() => confetti({ particleCount: 100, spread: 80, origin: { x: 0.2, y: 0.4 } }), 300);
        setTimeout(() => confetti({ particleCount: 100, spread: 80, origin: { x: 0.8, y: 0.4 } }), 600);
        dispatch({ type: 'SET_MITRA_STATE', payload: 'happy' });
        dispatch({ type: 'SET_MITRA_SPEECH', payload: { text: "Brilliant! You've identified all the guardrail metrics!", type: 'excited' } });
        setTimeout(() => setRevealHidden(true), 800);
        const score = Math.max(0, 100 - wrongAttempts * 15 - (hintUsed ? 25 : 0));
        trackEvent('level3_complete', { product: product.id, score, wrongAttempts });
        setTimeout(() => onComplete(score), 3500);
      }
    } else {
      setShakeCard(option.metric);
      playWrong();
      setWrongAttempts(prev => prev + 1);
      dispatch({ type: 'SET_MITRA_STATE', payload: 'confused' });
      dispatch({ type: 'SET_MITRA_SPEECH', payload: { text: option.why, type: 'speech' } });
      setFeedback({ text: `❌ ${option.metric}: ${option.why}`, correct: false });
      setTimeout(() => {
        setShakeCard(null);
        setWrongCards(prev => [...prev, option.metric]);
      }, 600);
      trackEvent('level3_wrong', { product: product.id, metric: option.metric });
    }
  };

  const showHint = () => {
    if (hintUsed) return;
    setHintUsed(true);
    dispatch({ type: 'USE_HINT' });
    dispatch({ type: 'SET_MITRA_STATE', payload: 'thinking' });
    dispatch({ type: 'SET_MITRA_SPEECH', payload: { text: 'Look for metrics that protect USERS from harmful side effects...', type: 'thought' } });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      {/* Growth hack scenario */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="border-3 border-black rounded-2xl shadow-[4px_4px_0_black] bg-gradient-to-br from-yellow-400 to-orange-400 p-5"
      >
        <div className="flex items-start gap-3">
          <span className="text-4xl">🚀</span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-orange-900 mb-1">⚠️ Growth Hack Alert!</p>
            <p className="text-base font-bold text-gray-900 leading-snug">{guardrails.scenario}</p>
          </div>
        </div>
      </motion.div>

      {/* Danger Meter */}
      <div className="border-3 border-black rounded-2xl shadow-[4px_4px_0_black] bg-white p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-bold text-gray-700">🚨 Danger Level</span>
          <motion.span
            key={dangerPct}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className="text-sm font-bold"
            style={{ color: dangerColor(dangerPct) }}
          >
            {dangerPct}%
          </motion.span>
        </div>
        <div className="w-full h-5 rounded-full border-3 border-black overflow-hidden bg-gray-100">
          <motion.div
            className="h-full rounded-full"
            animate={{ width: `${dangerPct}%`, backgroundColor: dangerColor(dangerPct) }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
        {completed && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-green-600 font-bold text-sm mt-2"
          >
            ✅ All guardrails identified! Danger neutralized.
          </motion.p>
        )}
      </div>

      {/* Instructions */}
      <div className="text-center">
        <h3 className="text-xl font-bold font-[Fredoka_One] text-white">🛡️ Find Guardrail Metrics</h3>
        <p className="text-sm text-slate-300 mt-1">
          Select the metrics that would catch hidden problems with this growth hack.
          Find all {guardrails.correctGuardrails.length} guardrails!
        </p>
      </div>

      {/* Guardrail option grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map(option => {
          const isCorrect = selectedCorrect.includes(option.metric);
          const isWrong = wrongCards.includes(option.metric);
          const isShaking = shakeCard === option.metric;

          return (
            <motion.button
              key={option.metric}
              onClick={() => handleCardClick(option)}
              disabled={isCorrect || isWrong || completed}
              animate={isShaking ? { x: [-8, 8, -8, 8, 0] } : {}}
              transition={{ duration: 0.35 }}
              className={[
                'text-left p-4 rounded-2xl border-3 border-black shadow-[3px_3px_0_black] transition-all duration-200',
                isCorrect
                  ? 'bg-green-50 border-green-500 shadow-[3px_3px_0_#22c55e] cursor-default'
                  : isWrong
                    ? 'bg-red-50 border-red-300 opacity-50 cursor-not-allowed'
                    : 'bg-white hover:bg-yellow-50 hover:shadow-[5px_5px_0_black] cursor-pointer active:translate-y-[2px] active:shadow-[1px_1px_0_black]',
              ].join(' ')}
            >
              <div className="flex items-start gap-2">
                <span className="text-lg flex-shrink-0">
                  {isCorrect ? '✅' : isWrong ? '❌' : '🛡️'}
                </span>
                <span className="font-semibold text-sm text-gray-800">{option.metric}</span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Feedback */}
      <AnimatePresence mode="wait">
        {feedback && (
          <motion.div
            key={feedback.text}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`border-3 border-black rounded-2xl shadow-[3px_3px_0_black] p-4 text-sm ${feedback.correct ? 'bg-green-50' : 'bg-orange-50'}`}
          >
            <p className="font-semibold text-gray-800">{feedback.text}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden problem reveal */}
      <AnimatePresence>
        {revealHidden && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="border-3 border-black rounded-2xl shadow-[4px_4px_0_black] bg-red-50 overflow-hidden"
          >
            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-red-500 mb-2">🔍 Hidden Problem Revealed!</p>
              <p className="font-bold text-gray-900">{guardrails.hiddenProblem}</p>
              <p className="text-sm text-gray-600 mt-2">Your guardrails would have caught this. Well done! 🎯</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats + Hint */}
      <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-4 py-2.5">
        <div className="text-sm font-bold text-slate-200">
          Found: <span className="text-emerald-400">{selectedCorrect.length}</span> / {guardrails.correctGuardrails.length}
          {wrongAttempts > 0 && <span className="text-rose-400 ml-3">Mistakes: -{wrongAttempts * 15} pts</span>}
        </div>
        {!completed && (
          <button
            onClick={showHint}
            disabled={hintUsed}
            className={`px-4 py-1.5 rounded-full border-2 border-black font-bold text-sm shadow-[2px_2px_0_black] transition-all
              ${hintUsed ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-[#FDCB6E] hover:bg-yellow-300 active:translate-y-[1px] active:shadow-[1px_1px_0_black]'}`}
          >
            💡 {hintUsed ? 'Hint used' : 'Hint (-25 pts)'}
          </button>
        )}
      </div>
    </div>
  );
}
