// sound.js — WebAudio bleeps: no audio files, everything synthesized.
'use strict';

let audioCtx = null;

/** Lazily create the shared AudioContext (browsers need a user gesture first). */
function audio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

/** One short tone: frequency, duration in seconds, wave shape, volume. */
function tone(freq, dur, type, vol, when) {
  const ctx = audio();
  if (!ctx) return;
  const t0 = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(vol || 0.12, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** Named game sounds. Each is a tiny melody of tones. */
function playSound(world, name) {
  if (world.muted) return;
  if (name === 'plant') { tone(520, 0.09, 'triangle', 0.14); tone(660, 0.12, 'triangle', 0.12, 0.07); }
  else if (name === 'water') { tone(880, 0.06, 'sine', 0.08); tone(740, 0.06, 'sine', 0.08, 0.06); tone(620, 0.08, 'sine', 0.08, 0.12); }
  else if (name === 'harvest') { tone(660, 0.08, 'triangle', 0.14); tone(880, 0.1, 'triangle', 0.14, 0.07); tone(1100, 0.14, 'triangle', 0.12, 0.14); }
  else if (name === 'coin') { tone(990, 0.07, 'square', 0.06); tone(1320, 0.16, 'square', 0.06, 0.07); }
  else if (name === 'error') { tone(180, 0.16, 'sawtooth', 0.08); }
  else if (name === 'day') { tone(440, 0.1, 'triangle', 0.1); tone(554, 0.1, 'triangle', 0.1, 0.09); tone(659, 0.16, 'triangle', 0.1, 0.18); }
  else if (name === 'click') { tone(700, 0.05, 'sine', 0.08); }
  else if (name === 'wilt') { tone(220, 0.2, 'sawtooth', 0.07); tone(160, 0.24, 'sawtooth', 0.07, 0.12); }
}
