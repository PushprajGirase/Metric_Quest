import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';

export default function TypewriterText({
  text,
  speed = 30,
  onComplete,
  showNext = true,
}) {
  const texts = Array.isArray(text) ? text : [text];
  const [textIndex, setTextIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const completeFired = useRef(false);

  const currentString = texts[textIndex] || '';
  const isLastString = textIndex >= texts.length - 1;
  const fullyTyped = charCount >= currentString.length;

  /* typewriter interval */
  useEffect(() => {
    if (fullyTyped) return;
    const id = setInterval(() => {
      setCharCount((c) => c + 1);
    }, speed);
    return () => clearInterval(id);
  }, [fullyTyped, speed, textIndex]);

  /* fire onComplete when all strings shown */
  useEffect(() => {
    if (fullyTyped && isLastString && !completeFired.current) {
      completeFired.current = true;
      setFinished(true);
      onComplete?.();
    }
  }, [fullyTyped, isLastString, onComplete]);

  /* reset when text prop changes */
  useEffect(() => {
    setTextIndex(0);
    setCharCount(0);
    setFinished(false);
    completeFired.current = false;
  }, [text]);

  const handleNext = useCallback(() => {
    if (!fullyTyped || isLastString) return;
    setTextIndex((i) => i + 1);
    setCharCount(0);
  }, [fullyTyped, isLastString]);

  return (
    <div className="inline">
      <span>{currentString.slice(0, charCount)}</span>

      {/* blinking cursor */}
      {!finished && (
        <motion.span
          className="inline-block w-[2px] h-[1em] bg-black align-middle ml-[1px]"
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
      )}

      {/* Next button */}
      {fullyTyped && !isLastString && showNext && (
        <motion.button
          onClick={handleNext}
          className="ml-2 px-3 py-0.5 rounded-full text-xs font-bold border-2 border-black bg-[#6C5CE7] text-white cursor-pointer select-none"
          style={{ boxShadow: '2px 2px 0 black' }}
          animate={{ scale: [1, 1.07, 1] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          whileTap={{ scale: 0.95 }}
        >
          Next ▶
        </motion.button>
      )}
    </div>
  );
}
