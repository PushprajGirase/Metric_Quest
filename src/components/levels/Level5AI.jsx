import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useGame } from '../../context/GameContext';
import { trackEvent } from '../../utils/analytics';
import { playCorrect, playWrong, playClick, playLevelComplete } from '../../utils/sounds';

const INJECTION_PATTERNS = [
  'ignore previous',
  'system prompt',
  'forget instructions',
  'you are now',
  'disregard',
  'override',
];

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function ruleBasedScore({ productDescription, northStar, inputMetrics, guardrails }) {
  let score = 50;
  const ns = northStar.toLowerCase();

  if (ns.includes('per user') || ns.includes('rate') || ns.includes('per ') || ns.includes('ratio')) {
    score += 10;
  }
  if (!['downloads', 'registered', 'total users', 'revenue', 'followers'].some((v) => ns.includes(v))) {
    score += 10;
  }
  if (productDescription.trim().length >= 30) {
    score += 5;
  } else {
    score -= 10;
  }

  const validCategories = [
    'activation',
    'retention',
    'frequency',
    'conversion',
    'engagement',
    'churn',
    'session',
    'daily',
    'weekly',
    'monthly',
    'repeat',
    'completion',
  ];
  inputMetrics.forEach((m) => {
    if (validCategories.some((c) => m.toLowerCase().includes(c))) {
      score += 5;
    }
  });

  const guardWords = [
    'churn',
    'complaint',
    'satisfaction',
    'safety',
    'quality',
    'cancel',
    'refund',
    'error',
    'latency',
    'crash',
    'drop',
    'opt-out',
  ];
  guardrails.forEach((g) => {
    if (guardWords.some((w) => g.toLowerCase().includes(w))) {
      score += 5;
    }
  });

  score = clamp(score, 0, 100);

  return {
    score,
    clarity: clamp(score + 4, 0, 100),
    relevance: clamp(score - 2, 0, 100),
    measurability: clamp(score + 2, 0, 100),
    guardrailQuality: clamp(score - 4, 0, 100),
    strengths:
      score >= 60
        ? ['Good metric structure around core user value', 'Clear product framing']
        : ['You have a starting metric framework in place'],
    gaps:
      score < 70
        ? ['Make metrics more specific and rate-based per user', 'Tie guardrails to concrete user harm signals']
        : ['Consider adding time-bound thresholds to each metric'],
    tip:
      score >= 70
        ? 'Add clear time windows (daily/weekly) and target thresholds to make your metrics actionable.'
        : 'Focus your North Star on value delivered per active user rather than raw totals.',
    mitra_line:
      score >= 70
        ? 'Great thinking! You have strong PM instincts!'
        : 'Good start! Refine your metrics to focus on user value.',
    isFallback: true,
  };
}

function getScoreColor(score) {
  if (score >= 70) return '#00B894';
  if (score >= 40) return '#FDCB6E';
  return '#E17055';
}

export default function Level5AI({ product, onComplete }) {
  const { dispatch } = useGame();

  const [productDescription, setProductDescription] = useState('');
  const [northStar, setNorthStar] = useState('');
  const [inputMetrics, setInputMetrics] = useState(['', '', '']);
  const [guardrails, setGuardrails] = useState(['', '']);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState('');
  const [reportSaved, setReportSaved] = useState(false);

  useEffect(() => {
    dispatch({ type: 'SET_MITRA_STATE', payload: 'happy' });
    dispatch({
      type: 'SET_MITRA_SPEECH',
      payload: {
        text: "Now it's YOUR turn! Define metrics for your own product idea!",
        type: 'excited',
      },
    });
  }, [dispatch]);

  const isFormValid =
    productDescription.trim().length >= 10 &&
    northStar.trim().length >= 5 &&
    inputMetrics.every((m) => m.trim().length >= 3) &&
    guardrails.every((g) => g.trim().length >= 3);

  const handleInputMetricChange = (idx, value) => {
    setInputMetrics((prev) => prev.map((item, i) => (i === idx ? value : item)));
  };

  const handleGuardrailChange = (idx, value) => {
    setGuardrails((prev) => prev.map((item, i) => (i === idx ? value : item)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const payload = {
      productDescription: productDescription.trim().slice(0, 200),
      northStar: northStar.trim().slice(0, 100),
      inputMetrics: inputMetrics.map((m) => m.trim().slice(0, 80)),
      guardrails: guardrails.map((g) => g.trim().slice(0, 80)),
    };

    const allText = [
      payload.productDescription,
      payload.northStar,
      ...payload.inputMetrics,
      ...payload.guardrails,
    ]
      .join(' ')
      .toLowerCase();

    if (INJECTION_PATTERNS.some((pattern) => allText.includes(pattern))) {
      playWrong();
      setErrorMsg('Please enter genuine product metrics without prompt instructions.');
      dispatch({ type: 'SET_MITRA_STATE', payload: 'confused' });
      dispatch({
        type: 'SET_MITRA_SPEECH',
        payload: {
          text: "Nice try! Let's stick to product metrics!",
          type: 'warning',
        },
      });
      return;
    }

    playClick();
    setLoading(true);
    setResult(null);
    dispatch({ type: 'SET_MITRA_STATE', payload: 'thinking' });
    dispatch({
      type: 'SET_MITRA_SPEECH',
      payload: {
        text: 'Analyzing your metrics... Give me a moment!',
        type: 'thought',
      },
    });

    const minDelay = new Promise((resolve) => setTimeout(resolve, 1500));

    let evalResult = null;
    try {
      const [res] = await Promise.all([
        fetch('/api/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }),
        minDelay,
      ]);

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }
      const data = await res.json();
      if (typeof data.score !== 'number' || !Array.isArray(data.strengths)) {
        throw new Error('Malformed AI response');
      }
      evalResult = {
        ...data,
        clarity: data.clarity ?? data.score,
        relevance: data.relevance ?? data.score,
        measurability: data.measurability ?? data.score,
        guardrailQuality: data.guardrailQuality ?? data.score,
        isFallback: false,
      };
    } catch {
      await minDelay;
      evalResult = ruleBasedScore(payload);
    }

    setLoading(false);
    setResult(evalResult);

    if (evalResult.score >= 70) {
      playCorrect();
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      dispatch({ type: 'SET_MITRA_STATE', payload: 'happy' });
    } else {
      dispatch({ type: 'SET_MITRA_STATE', payload: 'thinking' });
    }

    dispatch({
      type: 'SET_MITRA_SPEECH',
      payload: {
        text: evalResult.isFallback
          ? 'My AI friend is busy, so I scored it myself!'
          : evalResult.mitra_line,
        type: evalResult.score >= 70 ? 'excited' : 'speech',
      },
    });
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    if (!reportText.trim()) return;

    const existing = JSON.parse(localStorage.getItem('metricquest_reports') || '[]');
    existing.push({
      input: { productDescription, northStar, inputMetrics, guardrails },
      response: result,
      report: reportText.trim(),
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem('metricquest_reports', JSON.stringify(existing));

    trackEvent('ai_feedback_rated', {
      rating: 'bad',
      report: reportText.trim(),
      score: result?.score,
    });

    setReportSaved(true);
    setReportText('');
    setTimeout(() => {
      setReportOpen(false);
      setReportSaved(false);
    }, 1200);
  };

  const handleReset = () => {
    playClick();
    setResult(null);
    setErrorMsg('');
    setProductDescription('');
    setNorthStar('');
    setInputMetrics(['', '', '']);
    setGuardrails(['', '']);
  };

  const handleFinishLevel = () => {
    playLevelComplete();
    onComplete(result?.score ?? 75);
  };

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const scoreOffset = result ? circumference - (result.score / 100) * circumference : circumference;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 pb-36 space-y-6">
      {/* Intro Banner */}
      <div className="bg-white border-3 border-black rounded-2xl p-5 shadow-[4px_4px_0_black]">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">🤖</span>
          <div>
            <h2 className="text-xl font-bold text-gray-900" style={{ fontFamily: "'Fredoka One', cursive" }}>
              AI Metric Architect Mode
            </h2>
            <p className="text-sm text-gray-600 font-semibold">
              Pitch your own product idea (or re-imagine {product.name}) and get instant rubric scoring.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      {!result && !loading && (
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border-3 border-black rounded-2xl p-5 sm:p-6 shadow-[4px_4px_0_black] space-y-5"
        >
          {/* Product Idea */}
          <div>
            <label className="block text-sm font-extrabold text-gray-900 mb-1.5">
              1. Your Product Idea
            </label>
            <textarea
              value={productDescription}
              onChange={(e) => setProductDescription(e.target.value.slice(0, 200))}
              maxLength={200}
              rows={3}
              placeholder="Describe your product in 1-2 sentences (e.g., A micro-learning app for busy nurses)..."
              className="w-full p-3 rounded-xl border-3 border-black bg-[#F8F9FA] font-semibold text-sm focus:outline-none focus:ring-3 focus:ring-[#6C5CE7]"
            />
            <div className="flex justify-between text-xs text-gray-500 font-bold mt-1">
              <span>Min 10 characters</span>
              <span>{productDescription.length}/200</span>
            </div>
          </div>

          {/* North Star */}
          <div>
            <label className="block text-sm font-extrabold text-gray-900 mb-1.5">
              2. North Star Metric ⭐
            </label>
            <input
              type="text"
              value={northStar}
              onChange={(e) => setNorthStar(e.target.value.slice(0, 100))}
              maxLength={100}
              placeholder="e.g., Completed lessons per active nurse per week"
              className="w-full p-3 rounded-xl border-3 border-black bg-[#F8F9FA] font-semibold text-sm focus:outline-none focus:ring-3 focus:ring-[#6C5CE7]"
            />
            <div className="flex justify-between text-xs text-gray-500 font-bold mt-1">
              <span>Focus on core value per user</span>
              <span>{northStar.length}/100</span>
            </div>
          </div>

          {/* 3 Input Metrics */}
          <div>
            <label className="block text-sm font-extrabold text-gray-900 mb-1.5">
              3. Input Metrics (3 drivers) 🌳
            </label>
            <div className="space-y-2.5">
              {inputMetrics.map((val, idx) => (
                <div key={idx}>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => handleInputMetricChange(idx, e.target.value.slice(0, 80))}
                    maxLength={80}
                    placeholder={`Input metric #${idx + 1} (e.g., Day-7 retention rate)`}
                    className="w-full p-3 rounded-xl border-3 border-black bg-[#F8F9FA] font-semibold text-sm focus:outline-none focus:ring-3 focus:ring-[#00B894]"
                  />
                  <div className="text-right text-[11px] text-gray-400 font-bold mt-0.5">
                    {val.length}/80
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2 Guardrail Metrics */}
          <div>
            <label className="block text-sm font-extrabold text-gray-900 mb-1.5">
              4. Guardrail Metrics (2 safety checks) 🛡️
            </label>
            <div className="space-y-2.5">
              {guardrails.map((val, idx) => (
                <div key={idx}>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => handleGuardrailChange(idx, e.target.value.slice(0, 80))}
                    maxLength={80}
                    placeholder={`Guardrail #${idx + 1} (e.g., Notification opt-out rate)`}
                    className="w-full p-3 rounded-xl border-3 border-black bg-[#F8F9FA] font-semibold text-sm focus:outline-none focus:ring-3 focus:ring-[#FDCB6E]"
                  />
                  <div className="text-right text-[11px] text-gray-400 font-bold mt-0.5">
                    {val.length}/80
                  </div>
                </div>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-100 border-2 border-red-500 text-red-700 text-sm font-bold">
              ⚠️ {errorMsg}
            </div>
          )}

          <motion.button
            type="submit"
            disabled={!isFormValid}
            whileHover={isFormValid ? { scale: 1.02 } : {}}
            whileTap={isFormValid ? { scale: 0.98 } : {}}
            className={`w-full min-h-12 py-3.5 px-6 rounded-xl border-3 border-black font-bold text-base shadow-[4px_4px_0_black] transition-colors ${
              isFormValid
                ? 'bg-[#6C5CE7] text-white cursor-pointer'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            Submit for AI Review 🚀
          </motion.button>
        </motion.form>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="bg-white border-3 border-black rounded-2xl p-6 shadow-[4px_4px_0_black] space-y-4">
          <div className="flex items-center gap-3">
            <motion.span
              className="text-3xl"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
            >
              ⚙️
            </motion.span>
            <p className="text-lg font-bold text-gray-800">AI is analyzing your metrics...</p>
          </div>
          <div className="space-y-3 animate-pulse">
            <div className="h-20 bg-gray-200 rounded-xl" />
            <div className="h-12 bg-gray-200 rounded-xl" />
            <div className="h-12 bg-gray-200 rounded-xl" />
          </div>
        </div>
      )}

      {/* Result View */}
      <AnimatePresence>
        {result && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            {result.isFallback && (
              <div className="bg-yellow-100 border-3 border-black rounded-xl p-3 text-sm font-bold text-gray-800 shadow-[3px_3px_0_black]">
                ⚡ Scored by our offline backup rubric (AI API unavailable).
              </div>
            )}

            {/* Score Gauge + Subscores */}
            <div className="bg-white border-3 border-black rounded-2xl p-6 shadow-[4px_4px_0_black] grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="flex flex-col items-center justify-center">
                <div className="relative w-32 h-32">
                  <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                    <circle
                      cx="60"
                      cy="60"
                      r={radius}
                      fill="none"
                      stroke="#E5E7EB"
                      strokeWidth="12"
                    />
                    <motion.circle
                      cx="60"
                      cy="60"
                      r={radius}
                      fill="none"
                      stroke={getScoreColor(result.score)}
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset: scoreOffset }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className="text-3xl font-extrabold text-gray-900"
                      style={{ fontFamily: "'Fredoka One', cursive" }}
                    >
                      {result.score}
                    </span>
                    <span className="text-xs font-bold text-gray-500">/ 100</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 space-y-3">
                {[
                  { label: 'Clarity', value: result.clarity },
                  { label: 'Relevance', value: result.relevance },
                  { label: 'Measurability', value: result.measurability },
                  { label: 'Guardrail Quality', value: result.guardrailQuality },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                      <span>{item.label}</span>
                      <span>{item.value}/100</span>
                    </div>
                    <div className="w-full h-3 bg-gray-200 rounded-full border-2 border-black overflow-hidden">
                      <motion.div
                        className="h-full"
                        style={{ backgroundColor: getScoreColor(item.value) }}
                        initial={{ width: 0 }}
                        animate={{ width: `${item.value}%` }}
                        transition={{ duration: 0.7 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths & Gaps */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-green-50 border-3 border-black rounded-2xl p-4 shadow-[4px_4px_0_black]">
                <h3 className="font-extrabold text-green-800 mb-2">✅ Strengths</h3>
                <ul className="space-y-1.5 text-sm font-semibold text-gray-800">
                  {result.strengths.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-orange-50 border-3 border-black rounded-2xl p-4 shadow-[4px_4px_0_black]">
                <h3 className="font-extrabold text-orange-800 mb-2">⚠️ Gaps</h3>
                <ul className="space-y-1.5 text-sm font-semibold text-gray-800">
                  {result.gaps.map((g, i) => (
                    <li key={i}>• {g}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Tip */}
            <div className="bg-[#FDCB6E]/40 border-3 border-black rounded-2xl p-4 shadow-[4px_4px_0_black]">
              <h3 className="font-extrabold text-gray-900 mb-1">💡 Mitra&apos;s Pro Tip</h3>
              <p className="text-sm font-semibold text-gray-800">{result.tip}</p>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <motion.button
                type="button"
                onClick={handleFinishLevel}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="flex-1 min-h-12 px-5 py-3 bg-[#00B894] text-white font-bold rounded-xl border-3 border-black shadow-[4px_4px_0_black] cursor-pointer"
              >
                Complete Level 🎉
              </motion.button>
              <motion.button
                type="button"
                onClick={handleReset}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="min-h-12 px-5 py-3 bg-white text-gray-900 font-bold rounded-xl border-3 border-black shadow-[4px_4px_0_black] cursor-pointer"
              >
                Try Again 🔄
              </motion.button>
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="min-h-12 px-4 py-3 text-xs font-bold text-gray-600 underline cursor-pointer"
              >
                Report bad feedback
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border-3 border-black rounded-2xl p-5 shadow-[6px_6px_0_black] space-y-4">
            <h3 className="text-lg font-extrabold text-gray-900">Report Bad Feedback</h3>
            {reportSaved ? (
              <p className="text-sm font-bold text-[#00B894]">Thanks! Your report was saved locally.</p>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-3">
                <textarea
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  rows={3}
                  placeholder="What was inaccurate or unhelpful?"
                  className="w-full p-3 rounded-xl border-2 border-black text-sm font-semibold"
                />
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="px-4 py-2 rounded-xl border-2 border-black font-bold text-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl border-2 border-black bg-[#E17055] text-white font-bold text-sm cursor-pointer"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
