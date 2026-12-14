import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { playLevelComplete, playClick } from '../../utils/sounds';

export default function LevelComplete({
  score = 100,
  maxScore = 125,
  product,
  productId,
  levelNum,
  previousBest,
  onNext,
  onHome,
}) {
  const [displayScore, setDisplayScore] = useState(0);

  const starCount = score >= 100 ? 3 : score >= 70 ? 2 : 1;
  const resolvedProductId = product?.id || productId;

  useEffect(() => {
    playLevelComplete();
    confetti({
      particleCount: 110,
      spread: 80,
      origin: { y: 0.6 },
    });

    let current = 0;
    const step = Math.max(1, Math.ceil(score / 25));
    const timer = setInterval(() => {
      current += step;
      if (current >= score) {
        setDisplayScore(score);
        clearInterval(timer);
      } else {
        setDisplayScore(current);
      }
    }, 30);

    return () => clearInterval(timer);
  }, [score]);

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="w-full max-w-md bg-white border-4 border-black rounded-3xl p-6 sm:p-8 text-center shadow-[8px_8px_0_black]"
        initial={{ scale: 0.8, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <motion.div
          className="text-5xl mb-2"
          animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: 0.6 }}
        >
          🎉
        </motion.div>

        <h2 className="text-3xl font-bold text-gray-900 mb-1" style={{ fontFamily: "'Fredoka One', cursive" }}>
          Level Complete!
        </h2>
        <p className="text-sm font-semibold text-gray-500 mb-5">
          {product?.icon} {product?.name || resolvedProductId} • Level {levelNum}
        </p>

        {/* Stars */}
        <div className="flex items-center justify-center gap-3 mb-5">
          {[1, 2, 3].map((star) => {
            const earned = star <= starCount;
            return (
              <motion.span
                key={star}
                className={`text-4xl ${earned ? '' : 'grayscale opacity-30'}`}
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.15 * star, type: 'spring', stiffness: 300 }}
              >
                ⭐
              </motion.span>
            );
          })}
        </div>

        {/* Score box */}
        <div className="bg-yellow-100 border-3 border-black rounded-2xl p-4 mb-6 shadow-[4px_4px_0_black]">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Level Score</p>
          <p className="text-4xl font-extrabold text-[#6C5CE7]" style={{ fontFamily: "'Fredoka One', cursive" }}>
            {displayScore}
            <span className="text-base text-gray-500 font-bold"> / {maxScore}</span>
          </p>
          {previousBest !== null && previousBest !== undefined && score > previousBest && (
            <p className="text-xs font-bold text-[#00B894] mt-1">New Personal Best!</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          {levelNum < 5 && onNext && (
            <motion.button
              type="button"
              onClick={() => {
                playClick();
                onNext();
              }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="flex-1 min-h-12 px-5 py-3 bg-[#00B894] text-white font-bold rounded-xl border-3 border-black shadow-[4px_4px_0_black] cursor-pointer"
            >
              Next Level →
            </motion.button>
          )}
          <motion.button
            type="button"
            onClick={() => {
              playClick();
              onHome();
            }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            className="flex-1 min-h-12 px-5 py-3 bg-[#6C5CE7] text-white font-bold rounded-xl border-3 border-black shadow-[4px_4px_0_black] cursor-pointer"
          >
            Back to Map
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
