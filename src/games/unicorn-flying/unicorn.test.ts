import { describe, expect, it } from "vitest";
import { advance, type Flight, newFlight, starsFor, step } from "./engine";
import { GIFTS, UNICORN_LEVELS, type UnicornLevelConfig } from "./levels";

function fly(level: UnicornLevelConfig, pilot: (f: Flight) => -1 | 0 | 1) {
  const f = newFlight();
  for (let i = 0; i < 60 * 240 && !f.finished; i++) step(f, level, pilot(f), 1 / 60);
  return f;
}
/** Heads for the next star, keeping level until just past each one. */
const starPilot = (level: UnicornLevelConfig) => (f: Flight) => {
  const next = level.stars.find((s) => s.x > f.x - 80);
  const y = next?.y ?? 300;
  return Math.abs(y - f.y) < 14 ? 0 : y < f.y ? 1 : -1;
};

describe("levels", () => {
  it("get longer, faster and tighter, with more obstacles and different themes", () => {
    expect(UNICORN_LEVELS.map((l) => l.level)).toEqual([1, 2, 3]);
    const rising = (values: number[]) => values.every((v, i) => i === 0 || v > values[i - 1]);
    expect(rising(UNICORN_LEVELS.map((l) => l.lengthPx))).toBe(true);
    expect(rising(UNICORN_LEVELS.map((l) => l.scrollSpeed))).toBe(true);
    expect(rising(UNICORN_LEVELS.map((l) => l.lengthPx / l.scrollSpeed))).toBe(true);
    expect(rising(UNICORN_LEVELS.map((l) => -l.gapSize))).toBe(true);
    expect(rising(UNICORN_LEVELS.map((l) => l.obstacles.length))).toBe(true);
    expect(new Set(UNICORN_LEVELS.map((l) => l.theme)).size).toBe(3);
  });
  it("use every kind of obstacle", () => {
    expect(new Set(UNICORN_LEVELS.flatMap((l) => l.obstacles.map((o) => o.kind)))).toEqual(new Set(["cloud", "crystal-arch", "sparkle-ring", "floating-island", "crystal-pillar", "balloon"]));
  });
  it.each(UNICORN_LEVELS)("level $level can be flown cleanly by following the stars", (level) => {
    const f = fly(level, starPilot(level));
    expect(f.finished).toBe(true);
    expect(f.bumps).toBeLessThanOrEqual(1);
    expect(starsFor(f.collected.size, level.starCount)).toBe(3);
    // Every present is on the way, so a careful pilot ends up wearing them all.
    expect([...f.wearing].sort()).toEqual([...GIFTS].sort());
  });
  it.each(UNICORN_LEVELS)("level $level swoops up and down plenty", (level) => {
    const ys = level.stars.map((s) => s.y);
    let turns = 0;
    let [low, high, way] = [ys[0], ys[0], 0];
    for (const y of ys) {
      low = Math.min(low, y);
      high = Math.max(high, y);
      if (way >= 0 && y < high - 80) [way, low, high, turns] = [-1, y, y, turns + 1];
      else if (way <= 0 && y > low + 80) [way, low, high, turns] = [1, y, y, turns + 1];
    }
    expect(turns).toBeGreaterThanOrEqual(6 + level.level * 2);
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(260);
  });
  it.each(UNICORN_LEVELS)("level $level always reaches the end, however it is flown", (level) => {
    for (const lift of [0, 1, -1] as const) {
      const f = fly(level, () => lift);
      expect(f.finished).toBe(true);
    }
  });
});

describe("flying", () => {
  it("moves up and down smoothly", () => {
    const f = newFlight();
    let last = f.y;
    for (let i = 0; i < 30; i++) {
      step(f, UNICORN_LEVELS[0], 1, 1 / 60);
      expect(f.y).toBeLessThan(last);
      expect(last - f.y).toBeLessThan(7);
      last = f.y;
    }
  });
  it("a bump pushes back and never ends the game", () => {
    const level = { ...UNICORN_LEVELS[0], obstacles: [{ kind: "floating-island" as const, x: 300, y: 300 }] };
    const f = newFlight();
    let events: string[] = [];
    while (!events.includes("bump")) events = step(f, level, 0, 1 / 60);
    const at = f.x;
    for (let i = 0; i < 20; i++) step(f, level, 0, 1 / 60);
    expect(f.x).toBeLessThan(at);
    expect(f.finished).toBe(false);
  });
});

describe("slow screens", () => {
  it("fly as far and as high at 10 pictures a second as at 60", () => {
    const fly = (fps: number) => {
      const f = newFlight();
      for (let i = 0; i < fps * 0.5; i++) advance(f, UNICORN_LEVELS[0], 1, 1 / fps);
      return f;
    };
    expect(Math.abs(fly(10).x - fly(60).x)).toBeLessThan(6);
    expect(Math.abs(fly(10).y - fly(60).y)).toBeLessThan(6);
  });
  it("a long pause never turns into a jump", () => {
    const f = newFlight();
    advance(f, UNICORN_LEVELS[0], 0, 60);
    expect(f.x).toBeLessThan(20);
  });
});
