import { describe, expect, it } from "vitest";
import { clampPinch, FITTED, pinchAt } from "./pinch";

const box = { w: 800, h: 400 };
describe("pinching", () => {
  it("keeps the point between the fingers still", () => {
    const at = { x: 300, y: 150 };
    const v = pinchAt(FITTED, 2, at, box, 4);
    expect(v.k).toBe(2);
    expect([(at.x - v.x) / v.k, (at.y - v.y) / v.k]).toEqual([300, 150]);
  });
  it("never shows past the edges, zooms out past the start or in too far", () => {
    expect(clampPinch({ x: 90, y: 90, k: 2 }, box, 4)).toEqual({ x: 0, y: 0, k: 2 });
    expect(clampPinch({ x: -5000, y: -5000, k: 2 }, box, 4)).toEqual({ x: -800, y: -400, k: 2 });
    expect(pinchAt(FITTED, 0.3, { x: 1, y: 1 }, box, 4)).toEqual(FITTED);
    expect(pinchAt(FITTED, 99, { x: 0, y: 0 }, box, 4).k).toBe(4);
  });
});
