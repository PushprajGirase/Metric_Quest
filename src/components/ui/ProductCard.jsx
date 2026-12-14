import { motion } from 'framer-motion';
import ProgressBar from './ProgressBar';

export default function ProductCard({ product, progress, onClick, isExpanded = false }) {
  const completedLevels = progress?.completed ?? 0;
  const totalLevels = progress?.total ?? 5;
  const progressPercent = (completedLevels / totalLevels) * 100;

  return (
    <motion.div
      layout
      className={`backdrop-blur-md border rounded-2xl cursor-pointer overflow-hidden select-none transition-colors ${
        isExpanded
          ? 'bg-[#111C2E]/95 border-emerald-400/50 shadow-[0_0_28px_rgba(16,185,129,0.18)]'
          : 'bg-[#0F172A]/80 border-white/10 hover:border-emerald-400/35 shadow-[0_10px_28px_rgba(0,0,0,0.4)]'
      }`}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick?.(); }}
      aria-label={`${product.name} - ${completedLevels} of ${totalLevels} levels completed`}
    >
      {/* Glowing Product Accent Bar */}
      <div
        className="h-1.5 w-full"
        style={{
          background: `linear-gradient(90deg, ${product.color}, #10B981)`,
        }}
      />

      <div className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <motion.div
            className="w-12 h-12 rounded-xl border border-white/15 flex items-center justify-center text-2xl flex-shrink-0"
            style={{
              backgroundColor: `${product.color}28`,
              boxShadow: `0 0 18px ${product.color}30`,
            }}
            whileHover={{ rotate: [0, -8, 8, 0] }}
            transition={{ duration: 0.4 }}
          >
            {product.icon}
          </motion.div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-extrabold text-white leading-tight">
                {product.name}
              </h3>
              {completedLevels === totalLevels && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  Mastered
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-medium truncate mt-0.5">
              {product.description}
            </p>
          </div>

          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.25 }}
            className="w-8 h-8 rounded-lg border border-white/10 bg-white/[0.05] flex items-center justify-center text-slate-300 text-xs font-bold flex-shrink-0"
          >
            ▼
          </motion.div>
        </div>

        <ProgressBar
          value={progressPercent}
          color={product.color === '#000000' ? '#10B981' : product.color}
          label={`${completedLevels}/${totalLevels} levels`}
          showPercentage
        />
      </div>
    </motion.div>
  );
}
