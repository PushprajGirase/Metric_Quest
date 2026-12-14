import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ─── animation variant maps ─── */
export const bodyVariants = {
  idle: {
    y: [0, -5, 0],
    transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
  },
  thinking: {
    y: 0,
    rotate: -5,
    transition: { duration: 0.4 },
  },
  happy: {
    y: [-20, 0],
    transition: { duration: 0.5, ease: 'easeOut' },
  },
  confused: {
    rotate: [0, -8, 8, -8, 0],
    transition: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' },
  },
  pointing: {
    y: 0,
    transition: { duration: 0.3 },
  },
};

export const eyeBlinkVariants = {
  open: { scaleY: 1 },
  blink: {
    scaleY: [1, 0.1, 1],
    transition: { duration: 0.15 },
  },
};

/* ─── sparkle star for happy state ─── */
const Sparkle = ({ cx, cy, delay }) => (
  <motion.g
    initial={{ scale: 0, opacity: 0 }}
    animate={{ scale: [0, 1.2, 0], opacity: [0, 1, 0] }}
    transition={{ duration: 0.6, delay, repeat: Infinity, repeatDelay: 1 }}
    style={{ originX: `${cx}px`, originY: `${cy}px` }}
  >
    <motion.path
      d={`M${cx},${cy - 6} L${cx + 2},${cy - 2} L${cx + 6},${cy} L${cx + 2},${cy + 2} L${cx},${cy + 6} L${cx - 2},${cy + 2} L${cx - 6},${cy} L${cx - 2},${cy - 2} Z`}
      fill="#FDCB6E"
      stroke="#F39C12"
      strokeWidth={0.5}
    />
  </motion.g>
);

/* ─── main component ─── */
export default function MitraCharacter({
  state = 'idle',
  size = 120,
  direction = 'right',
}) {
  const [blink, setBlink] = useState('open');

  /* periodic eye‑blink in idle */
  useEffect(() => {
    if (state !== 'idle') return;
    const id = setInterval(() => {
      setBlink('blink');
      setTimeout(() => setBlink('open'), 200);
    }, 3000);
    return () => clearInterval(id);
  }, [state]);

  const scale = size / 120;

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 120 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ overflow: 'visible' }}
    >
      {/* whole‑body wrapper for state animation */}
      <motion.g
        variants={bodyVariants}
        animate={state}
        initial={false}
      >
        {/* ── HAIR (spiky) ── */}
        <motion.g>
          <path
            d="M35 48 Q38 20 50 28 Q52 12 60 22 Q64 8 70 22 Q78 14 76 30 Q88 24 85 48"
            fill="#1A1A2E"
            stroke="#111"
            strokeWidth={1.5}
          />
        </motion.g>

        {/* ── HEAD ── */}
        <motion.g
          animate={
            state === 'thinking'
              ? { rotate: -8, x: -2 }
              : state === 'confused'
              ? { rotate: [0, -6, 6, -6, 0], transition: { duration: 1.4, repeat: Infinity } }
              : { rotate: 0, x: 0 }
          }
          style={{ originX: '60px', originY: '55px' }}
        >
          {/* face */}
          <motion.ellipse
            cx={60}
            cy={55}
            rx={26}
            ry={28}
            fill="#C68642"
            stroke="#111"
            strokeWidth={2}
          />

          {/* ears */}
          <ellipse cx={34} cy={55} rx={5} ry={7} fill="#C68642" stroke="#111" strokeWidth={1.5} />
          <ellipse cx={86} cy={55} rx={5} ry={7} fill="#C68642" stroke="#111" strokeWidth={1.5} />

          {/* eyes */}
          <motion.g variants={eyeBlinkVariants} animate={blink} style={{ originX: '49px', originY: '52px' }}>
            <ellipse cx={49} cy={52} rx={5} ry={5.5} fill="white" stroke="#111" strokeWidth={1.2} />
            <circle cx={50} cy={52} r={2.5} fill="#111" />
            <circle cx={51} cy={51} r={1} fill="white" />
          </motion.g>
          <motion.g variants={eyeBlinkVariants} animate={blink} style={{ originX: '71px', originY: '52px' }}>
            <ellipse cx={71} cy={52} rx={5} ry={5.5} fill="white" stroke="#111" strokeWidth={1.2} />
            <circle cx={72} cy={52} r={2.5} fill="#111" />
            <circle cx={73} cy={51} r={1} fill="white" />
          </motion.g>

          {/* eyebrows */}
          <path d="M43 44 Q49 40 55 44" stroke="#1A1A2E" strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <path d="M65 44 Q71 40 77 44" stroke="#1A1A2E" strokeWidth={1.8} fill="none" strokeLinecap="round" />

          {/* nose */}
          <ellipse cx={60} cy={60} rx={2.5} ry={2} fill="#A0522D" />

          {/* mouth */}
          <motion.path
            d="M52 67 Q60 74 68 67"
            stroke="#111"
            strokeWidth={1.8}
            fill="none"
            strokeLinecap="round"
            animate={
              state === 'happy'
                ? { d: 'M50 66 Q60 78 70 66' }
                : state === 'confused'
                ? { d: 'M52 69 Q60 69 68 69' }
                : { d: 'M52 67 Q60 74 68 67' }
            }
          />

          {/* hair front spikes overlay */}
          <path
            d="M36 44 Q42 30 48 40 Q52 26 58 38 Q62 24 68 38 Q72 28 78 40 Q84 32 84 46"
            fill="#1A1A2E"
            stroke="#111"
            strokeWidth={1}
          />
        </motion.g>

        {/* ── BODY ── */}
        <motion.g>
          {/* neck */}
          <rect x={54} y={80} width={12} height={8} fill="#C68642" stroke="#111" strokeWidth={1.2} rx={2} />

          {/* t‑shirt */}
          <path
            d="M38 88 L42 85 L54 85 L54 88 L66 88 L66 85 L78 85 L82 88 L82 120 Q60 126 38 120 Z"
            fill="#6C5CE7"
            stroke="#111"
            strokeWidth={2}
          />

          {/* shirt collar */}
          <path
            d="M50 85 Q60 92 70 85"
            fill="none"
            stroke="#5A4BD1"
            strokeWidth={1.5}
          />

          {/* chart icon on shirt */}
          <g>
            <rect x={53} y={98} width={14} height={12} rx={1.5} fill="none" stroke="#FFF" strokeWidth={1.2} />
            <rect x={55} y={106} width={2.5} height={4} fill="#FDCB6E" rx={0.5} />
            <rect x={59} y={103} width={2.5} height={7} fill="#00B894" rx={0.5} />
            <rect x={63} y={100} width={2.5} height={10} fill="#E17055" rx={0.5} />
          </g>
        </motion.g>

        {/* ── ARMS ── */}
        {/* left arm – thinking: hand on chin  |  confused: hand on head */}
        <motion.g
          animate={
            state === 'thinking'
              ? { rotate: -60, x: 8, y: -20 }
              : state === 'confused'
              ? { rotate: [-40, -50, -40], x: 10, y: -28, transition: { duration: 1, repeat: Infinity } }
              : { rotate: 0, x: 0, y: 0 }
          }
          style={{ originX: '38px', originY: '92px' }}
          transition={{ duration: 0.4 }}
        >
          <path
            d="M38 90 L24 108 L22 112"
            stroke="#C68642"
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={22} cy={113} r={4} fill="#C68642" stroke="#111" strokeWidth={1} />
        </motion.g>

        {/* right arm – pointing or idle */}
        <motion.g
          animate={
            state === 'pointing'
              ? {
                  rotate: direction === 'left' ? 40 : -40,
                  x: direction === 'left' ? -20 : 20,
                  y: -10,
                }
              : { rotate: 0, x: 0, y: 0 }
          }
          style={{ originX: '82px', originY: '92px' }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        >
          <path
            d="M82 90 L96 108 L98 112"
            stroke="#C68642"
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={98} cy={113} r={4} fill="#C68642" stroke="#111" strokeWidth={1} />

          {/* pointing finger (visible only when pointing) */}
          {state === 'pointing' && (
            <motion.line
              x1={98}
              y1={113}
              x2={direction === 'left' ? 88 : 110}
              y2={108}
              stroke="#C68642"
              strokeWidth={3}
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.3 }}
            />
          )}
        </motion.g>

        {/* ── LEGS ── */}
        <path d="M48 120 L46 136" stroke="#111" strokeWidth={5} strokeLinecap="round" />
        <path d="M72 120 L74 136" stroke="#111" strokeWidth={5} strokeLinecap="round" />
        {/* shoes */}
        <ellipse cx={44} cy={137} rx={6} ry={3} fill="#333" stroke="#111" strokeWidth={1} />
        <ellipse cx={76} cy={137} rx={6} ry={3} fill="#333" stroke="#111" strokeWidth={1} />
      </motion.g>

      {/* ── THOUGHT DOTS (thinking state) ── */}
      <AnimatePresence>
        {state === 'thinking' && (
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.text
              x={60}
              y={12}
              textAnchor="middle"
              fontSize={18}
              fontWeight="bold"
              fill="#6C5CE7"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              ...
            </motion.text>
          </motion.g>
        )}
      </AnimatePresence>

      {/* ── QUESTION MARK (confused state) ── */}
      <AnimatePresence>
        {state === 'confused' && (
          <motion.text
            x={76}
            y={18}
            fontSize={20}
            fontWeight="bold"
            fill="#E17055"
            stroke="#111"
            strokeWidth={0.5}
            initial={{ opacity: 0, y: 24, scale: 0 }}
            animate={{ opacity: 1, y: 18, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            ?
          </motion.text>
        )}
      </AnimatePresence>

      {/* ── SPARKLES (happy state) ── */}
      <AnimatePresence>
        {state === 'happy' && (
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Sparkle cx={20} cy={30} delay={0} />
            <Sparkle cx={100} cy={25} delay={0.15} />
            <Sparkle cx={15} cy={70} delay={0.3} />
            <Sparkle cx={105} cy={65} delay={0.45} />
            <Sparkle cx={40} cy={10} delay={0.2} />
            <Sparkle cx={80} cy={8} delay={0.35} />
          </motion.g>
        )}
      </AnimatePresence>
    </motion.svg>
  );
}
