"use client";

/**
 * Tiny Web Audio synth for casino-style feedback (chip clicks, a win chime).
 * Off by default; the preference lives in localStorage. No audio files.
 */
const KEY = "ocean-pulse:sound";
let ctx: AudioContext | null = null;

export function soundEnabled(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

export function setSoundEnabled(on: boolean): void {
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* storage unavailable: preference not persisted */
  }
}

function tone(freq: number, start: number, duration: number, type: OscillatorType = "triangle", gain = 0.06) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
  osc.connect(g).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + duration);
}

export function play(kind: "tick" | "win" | "flip"): void {
  if (!soundEnabled() || typeof window === "undefined") return;
  ctx ??= new AudioContext();
  if (kind === "tick") tone(880, 0, 0.05, "square", 0.03);
  if (kind === "flip") tone(520, 0, 0.12);
  if (kind === "win") [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.25));
}
