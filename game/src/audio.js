/**
 * audio.js — tiny WebAudio sound effects, oscillators only.
 *
 * No audio files: every sound is a short oscillator blip shaped by a gain
 * envelope. The context is created lazily on the first user gesture (a key
 * press or click), so the page never tries to play before it is allowed to.
 * If the browser has no WebAudio, every call is a harmless no-op.
 */

/** Build the sound bank. Call once; sounds play through `play(name)`. */
export function createAudio() {
  let context = null;

  function ensureContext() {
    if (context) return context;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      context = new AudioContextClass();
    } catch {
      context = null;
    }
    return context;
  }

  /** Play one short tone: frequency sweep from `from` to `to` over `seconds`. */
  function tone(from, to, seconds, type, volume) {
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  return {
    /** Unlock the audio context from a user gesture. */
    unlock() {
      ensureContext();
    },
    /** Play a named effect: hit, heavy, block, jump, ko, round. */
    play(name) {
      if (name === 'hit') tone(220, 90, 0.09, 'square', 0.16);
      else if (name === 'heavy') tone(160, 45, 0.16, 'sawtooth', 0.22);
      else if (name === 'block') tone(520, 380, 0.06, 'triangle', 0.12);
      else if (name === 'jump') tone(300, 520, 0.08, 'sine', 0.08);
      else if (name === 'ko') {
        tone(392, 392, 0.12, 'square', 0.18);
        setTimeout(() => tone(311, 311, 0.12, 'square', 0.18), 130);
        setTimeout(() => tone(233, 180, 0.3, 'square', 0.2), 260);
      } else if (name === 'round') tone(660, 880, 0.12, 'triangle', 0.14);
    },
  };
}
