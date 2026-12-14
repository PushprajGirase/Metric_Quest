import { motion, AnimatePresence } from 'framer-motion';

const bubbleSpring = {
  type: 'spring',
  stiffness: 400,
  damping: 22,
};

const bubbleVariants = {
  hidden: { scale: 0, opacity: 0 },
  visible: { scale: 1, opacity: 1, transition: bubbleSpring },
  exit: { scale: 0, opacity: 0, transition: { duration: 0.2 } },
};

/* ── SVG starburst border for "excited" type ── */
const StarburstBorder = ({ children }) => {
  const w = 340;
  const h = 160;
  const cx = w / 2;
  const cy = h / 2;
  const spikes = 16;
  const outerR = Math.max(w, h) / 2 + 10;
  const innerR = outerR - 14;

  let d = '';
  for (let i = 0; i < spikes; i++) {
    const angleOuter = (Math.PI * 2 * i) / spikes - Math.PI / 2;
    const angleInner = (Math.PI * 2 * (i + 0.5)) / spikes - Math.PI / 2;
    const xO = cx + outerR * Math.cos(angleOuter);
    const yO = cy + outerR * Math.sin(angleOuter);
    const xI = cx + innerR * Math.cos(angleInner);
    const yI = cy + innerR * Math.sin(angleInner);
    d += i === 0 ? `M${xO},${yO}` : `L${xO},${yO}`;
    d += `L${xI},${yI}`;
  }
  d += 'Z';

  return (
    <div className="relative" style={{ filter: 'drop-shadow(4px 4px 0 black)' }}>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="none"
      >
        <path d={d} fill="#FFFDE7" stroke="black" strokeWidth={3} />
      </svg>
      <div className="relative z-10 px-5 py-4 text-gray-900">{children}</div>
    </div>
  );
};

export default function SpeechBubble({
  type = 'speech',
  children,
  visible = true,
  position = 'top',
}) {
  /* base styles shared by speech, thought, warning */
  const baseClasses =
    'relative rounded-2xl px-3.5 py-2.5 max-w-[240px] md:max-w-[290px] text-xs sm:text-sm text-gray-900 leading-relaxed font-[Nunito] select-none';

  const typeStyles = {
    speech: 'bg-white border-[3px] border-black',
    thought: 'bg-white border-[3px] border-black border-dashed',
    warning: 'bg-[#FDCB6E] border-[3px] border-black',
  };

  const comicShadow = { boxShadow: '4px 4px 0 black' };

  const renderTail = () => {
    if (type === 'thought') {
      /* circular bubbles tail */
      return (
        <div className="flex flex-col items-center -mt-1">
          <span className="block w-3 h-3 rounded-full border-[2px] border-black bg-white" />
          <span className="block w-2 h-2 rounded-full border-[2px] border-black bg-white mt-0.5" />
        </div>
      );
    }
    if (type === 'excited') return null;
    /* classic speech tail (speech & warning) */
    return (
      <div className="flex justify-center -mt-[2px]">
        <svg width="20" height="14" viewBox="0 0 20 14">
          <path
            d="M0 0 L10 14 L20 0"
            fill={type === 'warning' ? '#FDCB6E' : 'white'}
            stroke="black"
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* cover the top line so it merges with bubble */}
          <rect
            x={0}
            y={0}
            width={20}
            height={3}
            fill={type === 'warning' ? '#FDCB6E' : 'white'}
          />
        </svg>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          variants={bubbleVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="inline-block"
          style={{ originY: position === 'top' ? 1 : 0 }}
        >
          {type === 'excited' ? (
            <StarburstBorder>{children}</StarburstBorder>
          ) : (
            <div>
              <div className={baseClasses + ' ' + typeStyles[type]} style={comicShadow}>
                {type === 'warning' && (
                  <span className="mr-1 text-base" role="img" aria-label="warning">
                    ⚠️
                  </span>
                )}
                {children}
              </div>
              {renderTail()}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
