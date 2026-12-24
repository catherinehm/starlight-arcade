import { type Rng, seeded } from "../../shared/random";

export type ObstacleKind = "cloud" | "crystal-arch" | "sparkle-ring" | "floating-island" | "crystal-pillar" | "balloon";
export interface UnicornObstacle {
  kind: ObstacleKind;
  x: number;
  /** Middle of the gap for arches, pillars and rings; middle of the object for the rest. */
  y: number;
  moving?: { axis: "y"; amplitude: number; speed: number };
}
/** Presents along the way. Each one is worn for the rest of the flight. */
export const GIFTS = ["crown", "wings", "flowers", "bow", "rainbow"] as const;
export type Gift = (typeof GIFTS)[number];
export interface UnicornLevelConfig {
  level: 1 | 2 | 3;
  theme: string;
  lengthPx: number;
  scrollSpeed: number;
  gapSize: number;
  obstacles: UnicornObstacle[];
  starCount: number;
  stars: { x: number; y: number }[];
  gifts: { kind: Gift; x: number; y: number }[];
}
export const WORLD_HEIGHT = 600;
export const LIFT_SPEED = 360;
/** Everything above this is under the distance bar. */
export const SKY_TOP = 76;

interface Plan {
  level: 1 | 2 | 3;
  theme: string;
  lengthPx: number;
  scrollSpeed: number;
  gapSize: number;
  spacing: number;
  kinds: ObstacleKind[];
  drift: number;
  gifts: number;
  seed: number;
}
const PLANS: Plan[] = [
  { level: 1, theme: "Candy Sky", lengthPx: 7200, scrollSpeed: 185, gapSize: 300, spacing: 640, kinds: ["cloud", "floating-island", "sparkle-ring", "crystal-arch", "cloud"], drift: 30, gifts: 5, seed: 11 },
  { level: 2, theme: "Crystal Sunset", lengthPx: 11500, scrollSpeed: 230, gapSize: 250, spacing: 560, kinds: ["crystal-pillar", "balloon", "sparkle-ring", "floating-island", "crystal-arch", "cloud"], drift: 55, gifts: 8, seed: 22 },
  { level: 3, theme: "Starry Night", lengthPx: 17000, scrollSpeed: 280, gapSize: 212, spacing: 510, kinds: ["crystal-pillar", "sparkle-ring", "balloon", "crystal-arch", "crystal-pillar", "floating-island", "balloon"], drift: 80, gifts: 10, seed: 33 },
];

/** Gate obstacles have a gap to fly through; the others are flown around. */
export const isGate = (kind: ObstacleKind) => kind === "crystal-arch" || kind === "crystal-pillar" || kind === "sparkle-ring";

function build(plan: Plan): UnicornLevelConfig {
  const rng: Rng = seeded(plan.seed);
  const obstacles: UnicornObstacle[] = [];
  const route: { x: number; y: number }[] = [{ x: 0, y: 300 }, { x: 380, y: 300 }, { x: 620, y: 190 }, { x: 880, y: 330 }];
  let y = 330;
  let way = rng() < 0.5 ? 1 : -1;
  for (let x = 1000, i = 0; x < plan.lengthPx - 700; x += plan.spacing, i++) {
    const kind = plan.kinds[i % plan.kinds.length];
    // Never ask for more climb than the unicorn can manage between two obstacles.
    const reach = Math.min(330, ((plan.spacing - 200) / plan.scrollSpeed) * LIFT_SPEED * 0.62);
    // Gates keep their whole gap in the sky; everything else lets the route swoop higher and lower.
    const edge = isGate(kind) ? plan.gapSize / 2 + 20 : 70;
    // Up, then down, then up again, with now and then a surprise.
    if (rng() > 0.15) way = -way;
    const target = y + way * (0.6 + rng() * 0.4) * reach;
    y = Math.min(WORLD_HEIGHT - edge, Math.max(SKY_TOP + edge, target));
    const moves = kind === "sparkle-ring" || kind === "balloon";
    // A ring never swings so far that the star trail through it is blocked.
    const moving = moves ? { axis: "y" as const, amplitude: kind === "sparkle-ring" ? Math.min(plan.drift, plan.gapSize * 0.2) : plan.drift, speed: 0.7 + plan.level * 0.2 } : undefined;
    if (isGate(kind)) obstacles.push({ kind, x, y, ...(moving && { moving }) });
    else {
      // Put it beside the route, on whichever side has more room.
      const away = plan.gapSize / 2 + 40 + (moving?.amplitude ?? 0) * 0.5;
      obstacles.push({ kind, x, y: y > WORLD_HEIGHT / 2 ? y - away : y + away, ...(moving && { moving }) });
    }
    // The trail runs level past each obstacle, so turning for the next star is always safe.
    route.push({ x: x - 100, y }, { x: x + 100, y });
  }
  route.push({ x: plan.lengthPx, y: 300 });
  const at = (x: number) => {
    const i = Math.max(1, route.findIndex((p) => p.x >= x));
    const [a, b] = [route[i - 1], route[i]];
    return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
  };
  // A star just before and right beside every obstacle shows the way round it, with more in the open sky between.
  const xs = [430, 620, 760, ...obstacles.flatMap(({ x }, i) => [x - 100, x + 20, ...(i % 2 ? [] : [x + plan.spacing / 2])])];
  const stars = xs.map((x) => ({ x, y: at(x) }));
  // Presents wait just after an obstacle, while the trail is still level, so they are easy to catch.
  const gifts = Array.from({ length: plan.gifts }, (_, i) => {
    const x = obstacles[Math.round((i * (obstacles.length - 2)) / (plan.gifts - 1))].x + 112;
    return { kind: GIFTS[i % GIFTS.length], x, y: at(x) };
  });
  const { level, theme, lengthPx, scrollSpeed, gapSize } = plan;
  return { level, theme, lengthPx, scrollSpeed, gapSize, starCount: stars.length, obstacles, stars, gifts };
}
export const UNICORN_LEVELS: UnicornLevelConfig[] = PLANS.map(build);
