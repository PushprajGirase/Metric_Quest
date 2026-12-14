import { motion } from 'framer-motion';

export default function ProgressBar({
  value = 0,
  color = '#10B981',
  label = '',
  showPercentage = false,
}) {
  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-1.5">
          {label && (
            <span className="text-xs font-bold text-slate-300">{label}</span>
          )}
          {showPercentage && (
            <span className="text-xs font-bold text-emerald-400">
              {Math.round(clampedValue)}%
            </span>
          )}
        </div>
      )}
      <div className="w-full h-2.5 rounded-full overflow-hidden bg-slate-800/90 border border-white/10">
        <motion.div
          className="h-full rounded-full"
          style={{
            backgroundColor: color,
            boxShadow: `0 0 10px ${color}80`,
          }}
          initial={{ width: 0 }}
          animate={{ width: `${clampedValue}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
