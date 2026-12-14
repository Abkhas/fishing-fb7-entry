// Small synthesized sounds: no audio files, just short shaped tones. The
// context is made on the first key or click, as browsers require.
let context = null;

function ensure() {
  if (context) return context;
  try {
    context = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    context = null;
  }
  return context;
}

function tone(frequency, seconds, type = 'sine', gain = 0.05, slide = 0) {
  const audio = ensure();
  if (!audio) return;
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
  if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, frequency + slide), audio.currentTime + seconds);
  volume.gain.setValueAtTime(gain, audio.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + seconds);
  oscillator.connect(volume).connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + seconds);
}

export const sfx = {
  bite: () => tone(520, 0.09, 'triangle', 0.06, 120),
  hook: () => tone(300, 0.14, 'square', 0.04, 180),
  reel: () => tone(90, 0.03, 'sawtooth', 0.015),
  run: () => tone(160, 0.18, 'sawtooth', 0.04, -60),
  snap: () => tone(220, 0.35, 'sawtooth', 0.07, -180),
  land: () => { tone(440, 0.12, 'triangle', 0.05, 220); setTimeout(() => tone(660, 0.18, 'triangle', 0.04), 90); },
  coin: () => { tone(880, 0.07, 'square', 0.03); setTimeout(() => tone(1180, 0.1, 'square', 0.025), 60); },
  gate: () => tone(120, 0.5, 'sine', 0.05, -50),
};
