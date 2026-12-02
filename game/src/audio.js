// Sunpatch Garden — sounds: tiny synthesized blips from the Web Audio API.
// No audio files, no network: every sound is an oscillator shaped in code.

import { EVENT_DAY, EVENT_HARVESTED, EVENT_PLANTED, EVENT_SEASON, EVENT_WATERED, EVENT_WILTED } from './world.js';

let audioCtx = null;
let muted = false;

/** Lazily create the audio context (browsers need a user gesture first). */
function ctx() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

/** One short note: frequency, duration, waveform and volume. */
function blip(freq, dur, type, vol, when = 0) {
  const ac = ctx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ac.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur + 0.02);
}

/** Toggle sound on and off (key M). */
export function toggleMute() {
  muted = !muted;
  return muted;
}

/** Play the little tune that goes with a game event. */
export function playEvent(event) {
  if (event & EVENT_PLANTED) blip(520, 0.12, 'sine', 0.15);
  if (event & EVENT_WATERED) {
    blip(700, 0.1, 'sine', 0.12);
    blip(900, 0.12, 'sine', 0.1, 0.08);
  }
  if (event & EVENT_HARVESTED) {
    blip(660, 0.1, 'triangle', 0.15);
    blip(880, 0.14, 'triangle', 0.15, 0.09);
  }
  if (event & EVENT_DAY) blip(440, 0.18, 'sine', 0.1);
  if (event & EVENT_SEASON) {
    blip(523, 0.15, 'triangle', 0.15);
    blip(659, 0.15, 'triangle', 0.15, 0.12);
    blip(784, 0.25, 'triangle', 0.15, 0.24);
  }
  if (event & EVENT_WILTED) blip(220, 0.3, 'sawtooth', 0.08);
}

/** A coin sound when the harvest is sold. */
export function playCoins() {
  blip(988, 0.1, 'sine', 0.15);
  blip(1319, 0.18, 'sine', 0.15, 0.08);
}
