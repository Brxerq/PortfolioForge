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

/** Plays a sound. Call it only from a visitor's action or while a round they started runs. */
export function play(tune: keyof typeof TUNES) {
  if (!soundOn() || typeof AudioContext === 'undefined') return;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  const t0 = ctx.currentTime;
  TUNES[tune].forEach((hz, i) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    const at = t0 + i * 0.09;
    osc.type = 'square';
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0.06, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.08);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(at);
    osc.stop(at + 0.09);
  });
}
