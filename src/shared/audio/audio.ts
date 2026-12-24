/** All sound is made with Web Audio, so there are no audio files to download or license. */
export type Sfx = "tap" | "flip" | "match" | "sparkle" | "found" | "correct" | "cheer" | "oops" | "swish" | "bump";

let ctx: AudioContext | null = null;
let musicBus: GainNode | null = null;
let sfxBus: GainNode | null = null;
let musicOn = true;
let sfxOn = true;
let timer: ReturnType<typeof setInterval> | undefined;
let nextBeat = 0;
let beat = 0;

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function note(out: AudioNode, midi: number, at: number, length: number, volume: number, type: OscillatorType = "sine"): void {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = hz(midi);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

// A gentle music-box loop: four chords, eight beats each.
const CHORDS = [
  [60, 64, 67, 71],
  [57, 60, 64, 67],
  [53, 57, 60, 64],
  [55, 59, 62, 67],
];
const MELODY = [84, 0, 79, 83, 0, 76, 79, 0, 81, 0, 76, 79, 0, 72, 76, 0, 77, 0, 81, 84, 0, 79, 77, 0, 79, 0, 83, 86, 0, 83, 79, 0];
const BEAT = 0.32;

function schedule(): void {
  if (!ctx || !musicBus || ctx.state !== "running" || !musicOn) return;
  if (nextBeat < ctx.currentTime) nextBeat = ctx.currentTime + 0.05;
  while (nextBeat < ctx.currentTime + 0.6) {
    const chord = CHORDS[Math.floor(beat / 8) % 4];
    note(musicBus, chord[[0, 2, 1, 3, 2, 1, 3, 2][beat % 8]], nextBeat, 0.9, 0.12);
    if (beat % 8 === 0) note(musicBus, chord[0] - 12, nextBeat, 2.4, 0.16, "triangle");
    const tune = MELODY[beat % 32];
    if (tune && Math.floor(beat / 32) % 3 !== 2) note(musicBus, tune, nextBeat, 1.1, 0.09);
    nextBeat += BEAT;
    beat += 1;
  }
}

function applyMusic(): void {
  if (ctx && musicBus) musicBus.gain.setTargetAtTime(musicOn ? 0.5 : 0, ctx.currentTime, 0.05);
}

/** Call from a tap: iPad Safari only lets sound begin inside a touch. */
export function unlockAudio(): void {
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    ctx = new Ctor();
    musicBus = ctx.createGain();
    sfxBus = ctx.createGain();
    musicBus.gain.value = 0;
    sfxBus.gain.value = 0.7;
    musicBus.connect(ctx.destination);
    sfxBus.connect(ctx.destination);
    applyMusic();
    timer ??= setInterval(schedule, 200);
  }
  if (ctx.state !== "running" && !document.hidden) void ctx.resume().catch(() => undefined);
}

export function setAudioPrefs(prefs: { musicOn: boolean; sfxOn: boolean }): void {
  musicOn = prefs.musicOn;
  sfxOn = prefs.sfxOn;
  applyMusic();
}

export function playSfx(name: Sfx): void {
  if (!ctx || !sfxBus || !sfxOn || ctx.state !== "running") return;
  const out = sfxBus;
  const t = ctx.currentTime;
  const run = (notes: number[], step: number, length: number, volume: number, type?: OscillatorType) =>
    notes.forEach((n, i) => note(out, n, t + i * step, length, volume, type));
  switch (name) {
    case "tap": return run([76], 0, 0.12, 0.22, "triangle");
    case "flip": return run([67, 74], 0.04, 0.12, 0.18, "triangle");
    case "swish": return run([72, 76, 79], 0.03, 0.15, 0.12);
    case "match": return run([76, 81, 88], 0.08, 0.35, 0.25);
    case "found": return run([79, 86], 0.07, 0.3, 0.28);
    case "sparkle": return run([88, 91, 95, 100], 0.05, 0.4, 0.12);
    case "correct": return run([72, 76, 79, 84], 0.08, 0.35, 0.25);
    case "oops": return run([64, 60], 0.12, 0.25, 0.16);
    case "bump": return run([55, 62], 0.06, 0.2, 0.2, "triangle");
    case "cheer": return run([72, 76, 79, 84, 79, 84, 88, 91], 0.1, 0.5, 0.25);
  }
}

export function installAudio(): void {
  window.addEventListener("pointerdown", unlockAudio);
  window.addEventListener("pointerup", unlockAudio);
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    void (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => undefined);
  });
}
