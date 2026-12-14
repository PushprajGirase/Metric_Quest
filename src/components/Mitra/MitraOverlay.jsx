import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameContext } from '../../context/GameContext';
import MitraCharacter from './MitraCharacter';
import SpeechBubble from './SpeechBubble';
import TypewriterText from './TypewriterText';

export default function MitraOverlay() {
  const { state } = useGameContext();
  const { mitraState, mitraSpeech } = state;

  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [minimized, setMinimized] = useState(false);

  useEffect(() => {
    if (mitraSpeech?.text) {
      setBubbleVisible(true);
    }
  }, [mitraSpeech]);

  const toggleBubble = useCallback(() => {
    if (minimized) {
      setMinimized(false);
      return;
    }
    setBubbleVisible((v) => !v);
  }, [minimized]);

  const handleMinimize = useCallback((e) => {
    e.stopPropagation();
    setMinimized(true);
    setBubbleVisible(false);
  }, []);

  /* Show speech bubble whenever mitraSpeech changes */
  const hasSpeech = mitraSpeech && mitraSpeech.text;

  return (
    <div
      className="fixed bottom-4 right-4 md:right-8 z-50 flex flex-col items-center max-sm:right-1/2 max-sm:translate-x-1/2"
      style={{ pointerEvents: 'none' }}
    >
      {/* ── speech bubble ── */}
      <div style={{ pointerEvents: 'auto' }} className="mb-2">
        <AnimatePresence>
          {bubbleVisible && hasSpeech && !minimized && (
            <motion.div
              key="speech"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.25 }}
            >
              <SpeechBubble
                type={mitraSpeech.type || 'speech'}
                visible
                position="top"
              >
                <TypewriterText
                  text={mitraSpeech.text}
                  speed={30}
                />
              </SpeechBubble>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Mitra body (or minimized head) ── */}
      <div style={{ pointerEvents: 'auto' }} className="relative">
        <AnimatePresence mode="wait">
          {minimized ? (
            <motion.button
              key="minimized"
              onClick={() => setMinimized(false)}
              className="w-14 h-14 rounded-full bg-[#6C5CE7] border-[3px] border-black flex items-center justify-center cursor-pointer select-none"
              style={{ boxShadow: '3px 3px 0 black' }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              title="Show Mitra"
            >
              {/* tiny Mitra face */}
              <svg width={32} height={32} viewBox="30 20 60 65">
                <ellipse cx={60} cy={55} rx={26} ry={28} fill="#C68642" stroke="#111" strokeWidth={2} />
                <ellipse cx={49} cy={52} rx={4} ry={4.5} fill="white" stroke="#111" strokeWidth={1} />
                <circle cx={50} cy={52} r={2} fill="#111" />
                <ellipse cx={71} cy={52} rx={4} ry={4.5} fill="white" stroke="#111" strokeWidth={1} />
                <circle cx={72} cy={52} r={2} fill="#111" />
                <path d="M52 67 Q60 74 68 67" stroke="#111" strokeWidth={1.8} fill="none" strokeLinecap="round" />
                <path
                  d="M36 44 Q42 30 48 40 Q52 26 58 38 Q62 24 68 38 Q72 28 78 40 Q84 32 84 46"
                  fill="#1A1A2E"
                  stroke="#111"
                  strokeWidth={1}
                />
              </svg>
            </motion.button>
          ) : (
            <motion.div
              key="full"
              className="cursor-pointer select-none"
              onClick={toggleBubble}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <MitraCharacter state={mitraState || 'idle'} size={92} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Minimize button ── */}
        {!minimized && (
          <motion.button
            onClick={handleMinimize}
            className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-white border-2 border-black text-[10px] font-bold flex items-center justify-center cursor-pointer leading-none"
            style={{ boxShadow: '2px 2px 0 black' }}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            title="Minimize Mitra"
          >
            ✕
          </motion.button>
        )}

        {/* ── Help button ── */}
        {!minimized && hasSpeech && (
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              setBubbleVisible(true);
            }}
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-bold border-2 border-black bg-[#00B894] text-white cursor-pointer select-none whitespace-nowrap"
            style={{ boxShadow: '2px 2px 0 black' }}
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            whileTap={{ scale: 0.9 }}
          >
            Help 💡
          </motion.button>
        )}
      </div>
    </div>
  );
}
