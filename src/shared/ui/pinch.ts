/** What a pinched picture shows: content point p is drawn at x + p.x * k, in the box's own units. */
export interface Spot { x: number; y: number }
export interface PinchView extends Spot { k: number }
export interface BoxSize { w: number; h: number }
export const FITTED: PinchView = { x: 0, y: 0, k: 1 };

/** Keeps the picture over its box. `pad` is extra room to drag into once zoomed in, so nothing hides under a button. */
export function clampPinch({ x, y, k }: PinchView, { w, h }: BoxSize, max: number, pad = 0): PinchView {
  const zoom = Math.min(max, Math.max(1, k));
  if (zoom < 1.02) return FITTED;
  const keep = (v: number, size: number) => Math.min(pad, Math.max(size - size * zoom - pad, v));
  return { x: keep(x, w), y: keep(y, h), k: zoom };
}
/** Zooms so that whatever is under `at` stays under the fingers. */
export function pinchAt(view: PinchView, factor: number, at: Spot, size: BoxSize, max: number, pad = 0): PinchView {
  const k = Math.min(max, Math.max(1, view.k * factor));
  const ratio = k / view.k;
  return clampPinch({ x: at.x - (at.x - view.x) * ratio, y: at.y - (at.y - view.y) * ratio, k }, size, max, pad);
}
