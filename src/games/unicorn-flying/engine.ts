import { type Gift, LIFT_SPEED, SKY_TOP, type UnicornLevelConfig, WORLD_HEIGHT } from "./levels";
import { solidParts, touches } from "./obstacles";

export const BODY_RADIUS = 28;
export interface Flight {
  /** How far along the course the unicorn is. */
  x: number;
  y: number;
  vx: number;
  vy: number;
  time: number;
  /** After a bump the unicorn floats through things for a moment, so it can never be stuck. */
  safeUntil: number;
  collected: Set<number>;
  bumps: number;
  /** Everything the unicorn has put on so far. */
  wearing: Set<Gift>;
  opened: Set<number>;
  finished: boolean;
}
export type FlightEvent = "star" | "gift" | "bump" | "finish";
export const newFlight = (): Flight => ({ x: 0, y: 300, vx: 0, vy: 0, time: 0, safeUntil: 0, collected: new Set(), bumps: 0, wearing: new Set(), opened: new Set(), finished: false });

const towards = (v: number, to: number, step: number) => (v < to ? Math.min(to, v + step) : Math.max(to, v - step));

/** Longest time one frame may cover. Longer pauses (a locked iPad, a hidden tab) never turn into a jump. */
export const MAX_FRAME = 0.1;
const MAX_STEP = 0.034;
/** Moves on by a whole frame in small steps, so a slow iPad flies at the same speed and never skips through things. */
export function advance(f: Flight, level: UnicornLevelConfig, lift: -1 | 0 | 1, seconds: number): FlightEvent[] {
  const dt = Math.min(MAX_FRAME, Math.max(0, seconds));
  const steps = Math.max(1, Math.ceil(dt / MAX_STEP - 1e-9));
  return Array.from({ length: steps }, () => step(f, level, lift, dt / steps)).flat();
}

/** Moves the flight on by dt seconds. lift: 1 up, -1 down, 0 glide. */
export function step(f: Flight, level: UnicornLevelConfig, lift: -1 | 0 | 1, dt: number): FlightEvent[] {
  if (f.finished) return [];
  const events: FlightEvent[] = [];
  f.time += dt;
  f.vx = towards(f.vx, level.scrollSpeed, 420 * dt);
  f.vy = towards(f.vy, -lift * LIFT_SPEED, 1700 * dt);
  f.x = Math.max(0, f.x + f.vx * dt);
  f.y += f.vy * dt;
  const [top, bottom] = [SKY_TOP + BODY_RADIUS + 10, WORLD_HEIGHT - BODY_RADIUS - 8];
  if (f.y < top || f.y > bottom) {
    f.y = Math.min(bottom, Math.max(top, f.y));
    f.vy = 0;
  }
  if (f.time >= f.safeUntil) {
    const hit = level.obstacles.some((o) => Math.abs(o.x - f.x) < 160 && solidParts(o, level.gapSize, f.time).some((s) => touches(s, f.x, f.y, BODY_RADIUS)));
    if (hit) {
      f.vx = -230;
      f.safeUntil = f.time + 2.1;
      f.bumps++;
      events.push("bump");
    }
  }
  level.stars.forEach((s, i) => {
    if (!f.collected.has(i) && Math.hypot(s.x - f.x, s.y - f.y) < BODY_RADIUS + 34) {
      f.collected.add(i);
      events.push("star");
    }
  });
  level.gifts.forEach((g, i) => {
    if (!f.opened.has(i) && Math.hypot(g.x - f.x, g.y - f.y) < BODY_RADIUS + 52) {
      f.opened.add(i);
      f.wearing.add(g.kind);
      events.push("gift");
    }
  });
  if (f.x >= level.lengthPx) {
    f.finished = true;
    events.push("finish");
  }
  return events;
}
export const starsFor = (collected: number, total: number) => (collected >= total * 0.8 ? 3 : collected >= total * 0.45 ? 2 : 1);
