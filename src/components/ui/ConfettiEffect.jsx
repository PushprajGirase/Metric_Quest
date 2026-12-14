import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

const confettiConfigs = {
  default: {
    particleCount: 80,
    spread: 70,
    origin: { y: 0.6 },
  },
  stars: {
    particleCount: 60,
    spread: 100,
    shapes: ['star'],
    colors: ['#FFD700', '#FFA500', '#FF6347', '#6C5CE7', '#00B894'],
    origin: { y: 0.5 },
  },
  celebration: {
    particleCount: 150,
    spread: 120,
    startVelocity: 45,
    decay: 0.9,
    gravity: 0.8,
    ticks: 300,
    origin: { y: 0.4 },
    colors: ['#6C5CE7', '#00B894', '#FDCB6E', '#E17055', '#FF6B6B', '#48DBFB'],
  },
};

export default function ConfettiEffect({ trigger = false, type = 'default' }) {
  const prevTrigger = useRef(false);

  useEffect(() => {
    if (trigger && !prevTrigger.current) {
      const config = confettiConfigs[type] || confettiConfigs.default;

      if (type === 'celebration') {
        // Fire multiple bursts for celebration
        const fire = (delay) => {
          setTimeout(() => {
            confetti({
              ...config,
              origin: { x: 0.2 + Math.random() * 0.6, y: 0.3 + Math.random() * 0.3 },
            });
          }, delay);
        };
        fire(0);
        fire(200);
        fire(400);
      } else {
        confetti(config);
      }
    }
    prevTrigger.current = trigger;
  }, [trigger, type]);

  return null;
}
