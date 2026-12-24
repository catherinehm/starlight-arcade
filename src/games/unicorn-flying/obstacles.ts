import { type UnicornObstacle, WORLD_HEIGHT } from "./levels";

export type Solid = { type: "circle"; x: number; y: number; r: number } | { type: "box"; x: number; y: number; w: number; h: number };
export const PILLAR_WIDTH = 84;
export const RING_WIDTH = 46;
/** Drawn size of the free-standing obstacles. */
export const OBJECT_SIZE = { cloud: [200, 130], "floating-island": [190, 170], balloon: [110, 140] } as const;

export const centreY = (o: UnicornObstacle, time: number) => o.y + (o.moving ? Math.sin(time * o.moving.speed + o.x) * o.moving.amplitude : 0);

/** The parts that bump, a little smaller than they look so near misses feel kind. */
export function solidParts(o: UnicornObstacle, gap: number, time: number): Solid[] {
  const y = centreY(o, time);
  switch (o.kind) {
    case "crystal-pillar":
    case "crystal-arch": {
      const w = PILLAR_WIDTH - 20;
      return [
        { type: "box", x: o.x - w / 2, y: -100, w, h: y - gap / 2 + 100 },
        { type: "box", x: o.x - w / 2, y: y + gap / 2, w, h: WORLD_HEIGHT + 100 - (y + gap / 2) },
      ];
    }
    case "sparkle-ring":
      return [y - gap / 2, y + gap / 2].map((ry) => ({ type: "circle", x: o.x, y: ry, r: 14 }));
    case "cloud":
      return [{ type: "circle", x: o.x - 42, y: y + 14, r: 34 }, { type: "circle", x: o.x + 42, y: y + 14, r: 34 }, { type: "circle", x: o.x, y: y - 6, r: 42 }];
    case "floating-island":
      return [{ type: "box", x: o.x - 74, y: y - 34, w: 148, h: 40 }, { type: "circle", x: o.x, y: y + 24, r: 38 }];
    case "balloon":
      return [{ type: "circle", x: o.x, y: y - 14, r: 40 }];
  }
}
export function touches(s: Solid, x: number, y: number, r: number): boolean {
  if (s.type === "circle") return Math.hypot(s.x - x, s.y - y) < s.r + r;
  const dx = x - Math.min(s.x + s.w, Math.max(s.x, x));
  const dy = y - Math.min(s.y + s.h, Math.max(s.y, y));
  return dx * dx + dy * dy < r * r;
}
