/** Short game sounds made in the browser (WebAudio): no files, no network. Off when the visitor turns it off. */
const KEY = 'pf-game-sound';
let ctx: AudioContext | null = null;

export function soundOn() {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}
export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // Private mode: the choice is not kept.
  }
}

/** The notes of each sound, in Hz. */
export const TUNES = { start: [440, 660], point: [880], over: [520, 390, 260] } as const;

/** Makes the audio context from the visitor's press, before any await, so the browser lets it play. */
export function wake() {
  if (!soundOn() || typeof AudioContext === 'undefined') return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch {
    // No audio on this device or browser.
  }
  return ctx;
}

/** Plays a sound. Call it only from a visitor's action or while a round they started runs. */
export function play(tune: keyof typeof TUNES) {
  // A sound must never throw inside a game tick: no audio is better than a stopped loop.
  try {
    const ctx = wake();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    TUNES[tune].forEach((hz, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const at = t0 + i * 0.09;
      osc.type = 'square';
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.06, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.08);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.09);
    });
  } catch {
    // No audio on this device or browser.
  }
}

/**
 * One short note that slides from `from` to `to` Hz, as the games' own sounds (a kick, a goal, a bat): `delay` and
 * `length` in seconds. Silent while the sound is off, or before the visitor's first press woke the audio.
 */
export function tone(
  from: number,
  to: number,
  delay: number,
  length: number,
  gain: number,
  type: OscillatorType = 'triangle'
) {
  try {
    if (!soundOn() || ctx?.state !== 'running') return;
    const at = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const volume = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + length * 0.85);
    volume.gain.setValueAtTime(gain, at);
    volume.gain.exponentialRampToValueAtTime(0.001, at + length);
    osc.connect(volume).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + length);
  } catch {
    // No audio on this device or browser.
  }
}
