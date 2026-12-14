import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../../context/GameContext';

const levelMeta = [
  { num: 1, title: 'Pick the North Star', icon: '⭐' },
  { num: 2, title: 'Build the Metric Tree', icon: '🌳' },
  { num: 3, title: 'Guardrail Metrics', icon: '🛡️' },
  { num: 4, title: 'Diagnose a Metric Drop', icon: '📉' },
  { num: 5, title: 'AI Mode', icon: '🤖' },
];

export default function LevelMap({ product, onSelectLevel }) {
  const navigate = useNavigate();
  const { isLevelUnlocked, getLevelScore } = useGame();
  const productId = product.id;
  const accentColor = product.color === '#000000' ? '#10B981' : product.color;

  const handleSelect = (levelNum) => {
    if (!isLevelUnlocked(productId, levelNum)) return;
    if (onSelectLevel) {
      onSelectLevel(levelNum);
    } else {
      navigate(`/level/${productId}/${levelNum}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="px-4 pb-5"
    >
      <div className="flex flex-col items-center gap-0 py-2">
        {levelMeta.map((level, idx) => {
          const unlocked = isLevelUnlocked(productId, level.num);
          const score = getLevelScore(productId, level.num);
          const completed = score !== null;
          const isCurrent = unlocked && !completed;

          return (
            <div key={level.num} className="flex flex-col items-center">
              {idx > 0 && (
                <div
                  className="w-0.5 h-6"
                  style={{
                    backgroundImage: completed
                      ? 'linear-gradient(#10B981, #10B981)'
                      : 'repeating-linear-gradient(to bottom, rgba(148,163,184,0.35) 0, rgba(148,163,184,0.35) 4px, transparent 4px, transparent 8px)',
                    backgroundSize: '2px 8px',
                  }}
                />
              )}

              <motion.button
                className={`
                  relative w-[60px] h-[60px] rounded-full flex flex-col items-center justify-center
                  text-sm font-bold transition-colors cursor-pointer
                  ${completed
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : isCurrent
                      ? 'bg-slate-800/90 text-white'
                      : 'bg-slate-900/70 text-slate-500 cursor-not-allowed'
                  }
                `}
                style={{
                  border: `2px solid ${
                    completed ? '#10B981' : isCurrent ? accentColor : 'rgba(255,255,255,0.12)'
                  }`,
                  boxShadow: completed
                    ? '0 0 18px rgba(16, 185, 129, 0.35)'
                    : isCurrent
                      ? `0 0 18px ${accentColor}45`
                      : 'none',
                }}
                onClick={() => handleSelect(level.num)}
                disabled={!unlocked}
                whileHover={unlocked ? { scale: 1.1 } : {}}
                whileTap={unlocked ? { scale: 0.95 } : {}}
                animate={
                  isCurrent
                    ? {
                        boxShadow: [
                          `0 0 0 2px ${accentColor}33`,
                          `0 0 0 8px ${accentColor}15`,
                          `0 0 0 2px ${accentColor}33`,
                        ],
                      }
                    : {}
                }
                transition={
                  isCurrent
                    ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
                    : {}
                }
                aria-label={`${level.title} - ${
                  completed ? `Completed, score ${score}` : unlocked ? 'Unlocked' : 'Locked'
                }`}
              >
                {completed && (
                  <span className="absolute -top-1 -right-1 bg-emerald-500 text-slate-950 font-black rounded-full w-5 h-5 flex items-center justify-center text-xs border-2 border-[#0D1524]">
                    ✓
                  </span>
                )}

                {!unlocked && <span className="text-lg">🔒</span>}

                {unlocked && (
                  <>
                    <span className="text-lg leading-none">{level.icon}</span>
                    <span className="text-[10px] leading-none mt-0.5 text-slate-300">{level.num}</span>
                  </>
                )}
              </motion.button>

              <div className="text-center mt-1.5 mb-1">
                <p
                  className={`text-xs font-bold leading-tight ${
                    unlocked ? 'text-slate-100' : 'text-slate-500'
                  }`}
                >
                  {level.title}
                </p>
                {completed && (
                  <p className="text-[10px] text-emerald-400 font-bold mt-0.5">
                    🏆 {score} pts
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
