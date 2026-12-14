import { useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { toPng } from 'html-to-image';

export default function ShareCard({ score = 0, streak = 0, badges = [], levelsCompleted = 0 }) {
  const cardRef = useRef(null);

  const handleShare = useCallback(async () => {
    if (!cardRef.current) return;
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement('a');
      link.download = 'metric-quest-results.png';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export image:', err);
    }
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Compact proportional shareable card */}
      <div
        ref={cardRef}
        className="relative overflow-hidden"
        style={{
          width: 320,
          height: 410,
          background: 'linear-gradient(145deg, #0D1B2A 0%, #0F3D3E 52%, #1E1B4B 100%)',
          borderRadius: 20,
          border: '2px solid rgba(52, 211, 153, 0.45)',
          boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
          fontFamily: "'Nunito', sans-serif",
        }}
      >
        <div
          className="absolute -top-10 -right-10 w-36 h-36 rounded-full opacity-20"
          style={{ background: '#10B981' }}
        />
        <div
          className="absolute -bottom-14 -left-14 w-44 h-44 rounded-full opacity-15"
          style={{ background: '#6366F1' }}
        />

        <div className="relative z-10 flex flex-col items-center justify-between h-full p-6 text-white">
          <div className="text-center">
            <p className="text-xs font-bold text-emerald-300 tracking-widest uppercase mb-0.5">
              📊 Results Card
            </p>
            <h2 className="text-2xl font-black tracking-tight text-white">
              METRIC QUEST
            </h2>
          </div>

          <div className="text-center my-2">
            <motion.div
              className="text-5xl font-black text-emerald-400"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.2 }}
            >
              {score}
            </motion.div>
            <p className="text-sm font-bold text-slate-300 mt-0.5">Total Score</p>
          </div>

          <div className="flex gap-5 justify-center w-full py-2.5 rounded-xl bg-white/[0.06] border border-white/10">
            <div className="text-center">
              <div className="text-lg font-extrabold">{streak}</div>
              <div className="text-[11px] text-slate-300">🔥 Streak</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-extrabold">{badges.length}</div>
              <div className="text-[11px] text-slate-300">🏅 Badges</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-extrabold">{levelsCompleted}/25</div>
              <div className="text-[11px] text-slate-300">📊 Levels</div>
            </div>
          </div>

          {badges.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5 mt-1">
              {badges.slice(0, 4).map((b) => (
                <span
                  key={b.id}
                  className="bg-emerald-500/20 border border-emerald-400/30 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-emerald-200"
                >
                  {b.name}
                </span>
              ))}
            </div>
          )}

          <div className="text-center mt-auto pt-2">
            <p className="text-xs font-semibold text-slate-300 italic">
              &ldquo;Mastering product metrics one quest at a time&rdquo;
            </p>
          </div>
        </div>
      </div>

      <motion.button
        className="flex items-center gap-2 px-5 py-2.5 bg-emerald-400 text-slate-950 text-sm font-extrabold rounded-xl shadow-[0_0_16px_rgba(16,185,129,0.3)] cursor-pointer"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleShare}
      >
        📥 Download PNG Card
      </motion.button>
    </div>
  );
}
