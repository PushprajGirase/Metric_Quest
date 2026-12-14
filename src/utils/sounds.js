let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playTone(frequency, startTime, duration, type = 'sine', gain = 0.3) {
  const ctx = getAudioContext();
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gainNode.gain.setValueAtTime(gain, startTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
}

// Two ascending notes: C5 (523Hz), E5 (659Hz), 100ms each
export function playCorrect() {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  playTone(523.25, now, 0.1);
  playTone(659.25, now + 0.1, 0.1);
}

// Two descending notes: E4 (330Hz), C4 (262Hz), 150ms each
export function playWrong() {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  playTone(329.63, now, 0.15);
  playTone(261.63, now + 0.15, 0.15);
}

// Short 1000Hz blip, 50ms
export function playClick() {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  playTone(1000, now, 0.05);
}

// Arpeggio C5-E5-G5-C6, 100ms each
export function playLevelComplete() {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  playTone(523.25, now, 0.1);
  playTone(659.25, now + 0.1, 0.1);
  playTone(783.99, now + 0.2, 0.1);
  playTone(1046.50, now + 0.3, 0.1);
}

// Quick sweep from 1000Hz to 3000Hz, 200ms
export function playConfetti() {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(1000, now);
  oscillator.frequency.linearRampToValueAtTime(3000, now + 0.2);
  gainNode.gain.setValueAtTime(0.3, now);
  gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start(now);
  oscillator.stop(now + 0.2);
}
