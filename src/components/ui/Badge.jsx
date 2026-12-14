import { motion } from 'framer-motion';
import { useState } from 'react';

const badgeIcons = {
  first_step: '🥇',
  high_five: '🖐️',
  perfect_score: '💯',
  streak_3: '🔥',
  streak_5: '⚡',
  ten_levels: '🏅',
  no_hints: '🧠',
  all_products: '🌍',
};

export default function Badge({ name, icon, earned = false, description = '' }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const displayIcon = icon || badgeIcons[name] || '🏆';

  return (
    <div className="relative inline-flex flex-col items-center">
      <motion.div
        className={`
          w-14 h-14 rounded-full flex items-center justify-center text-2xl
          border-2 cursor-pointer select-none
          ${earned
            ? 'bg-emerald-500/20 border-emerald-400'
            : 'bg-slate-800/70 border-white/10 grayscale opacity-45'
          }
        `}
        style={earned ? { boxShadow: '0 0 18px rgba(16, 185, 129, 0.35)' } : {}}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onHoverStart={() => setShowTooltip(true)}
        onHoverEnd={() => setShowTooltip(false)}
        onTap={() => setShowTooltip((prev) => !prev)}
        {...(earned
          ? {
              initial: { scale: 0 },
              animate: { scale: 1 },
              transition: { type: 'spring', stiffness: 400, damping: 12 },
            }
          : {})}
      >
        {displayIcon}
      </motion.div>

      <span
        className={`text-xs font-bold mt-1.5 text-center leading-tight ${
          earned ? 'text-slate-100' : 'text-slate-500'
        }`}
      >
        {name}
      </span>

      {showTooltip && description && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute -top-16 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap z-50 border border-white/20 shadow-xl"
        >
          {description}
          <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-slate-900" />
        </motion.div>
      )}
    </div>
  );
}
