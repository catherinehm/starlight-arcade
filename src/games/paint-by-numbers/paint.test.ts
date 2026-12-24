import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import INDEX from "./data/index.json";
import { type PaintPicture, slotFor, slotIndex } from "./pictures";
import { clampView, MAX_ZOOM, middle, pan, zoomAt } from "./zoom";

const load = (id: string): PaintPicture => JSON.parse(readFileSync(new URL(`./data/pictures/${id}.json`, import.meta.url), "utf8"));
const numbered = INDEX.filter((p) => !p.blank);

describe("pictures", () => {
  it("offers 25 different numbered pictures and some blank canvases", () => {
    expect(numbered).toHaveLength(25);
    expect(new Set(INDEX.map((p) => p.id)).size).toBe(INDEX.length);
    expect(INDEX.length - 25).toBeGreaterThanOrEqual(4);
  });
  it.each(numbered)("$id has 10-20 colours, fine regions, and every number is usable", ({ id }) => {
    const p = load(id);
    expect(p.palette.length).toBeGreaterThanOrEqual(10);
    expect(p.palette.length).toBeLessThanOrEqual(20);
    expect(p.regions.length).toBeGreaterThanOrEqual(35);
    expect(new Set(p.palette.map((c) => c.hex)).size).toBe(p.palette.length);
    expect(new Set(p.regions.map((r) => r.colourNumber))).toEqual(new Set(p.palette.map((c) => c.number)));
    expect(new Set(p.regions.map((r) => r.id)).size).toBe(p.regions.length);
  });
});

describe("zoom", () => {
  it("keeps the point under the finger still", () => {
    const start = { x: 100, y: 80, k: 2 };
    const at = { x: 220, y: 170 };
    const next = zoomAt(start, 1.5, at);
    expect((at.x - next.x) * next.k).toBeCloseTo((at.x - start.x) * start.k);
    expect((at.y - next.y) * next.k).toBeCloseTo((at.y - start.y) * start.k);
  });
  it("never leaves the picture", () => {
    expect(clampView({ x: -50, y: 999, k: 2 })).toEqual({ x: 0, y: 180, k: 2 });
    expect(zoomAt({ x: 0, y: 0, k: 1 }, 100, { x: 0, y: 0 }).k).toBe(MAX_ZOOM);
    expect(pan({ x: 0, y: 0, k: 1 }, 50, 50)).toEqual({ x: 0, y: 0, k: 1 });
    expect(middle({ x: 0, y: 0, k: 1 })).toEqual({ x: 240, y: 180 });
  });
  it("lets the picture be dragged clear of the buttons, but only once zoomed in", () => {
    const pad = { l: 40, t: 20, r: 100, b: 80 };
    expect(clampView({ x: -500, y: -500, k: 2 }, undefined, pad)).toEqual({ x: -20, y: -10, k: 2 });
    expect(clampView({ x: 999, y: 999, k: 2 }, undefined, pad)).toEqual({ x: 290, y: 220, k: 2 });
    expect(clampView({ x: 999, y: 999, k: 1 }, undefined, pad)).toEqual({ x: 0, y: 0, k: 1 });
  });
});

it("house slots fill room by room", () => {
  expect([0, 3, 4].map(slotFor)).toEqual([{ room: 0, wall: 0, slot: 0 }, { room: 0, wall: 1, slot: 1 }, { room: 1, wall: 0, slot: 0 }]);
  for (let n = 0; n < 20; n++) expect(slotIndex(slotFor(n))).toBe(n);
});
