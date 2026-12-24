/** What part of the picture is on screen. x, y is the top-left corner in picture units; k is the zoom. */
export interface View { x: number; y: number; k: number }
export interface Size { w: number; h: number }
export const PICTURE: Size = { w: 480, h: 360 };
export const MAX_ZOOM = 6;
export const START_VIEW: View = { x: 0, y: 0, k: 1 };

/** Extra room to drag into once zoomed in, in picture units at zoom 1, so nothing stays hidden under a button. */
export interface Pad { l: number; t: number; r: number; b: number; /** Also before zooming in. */ always?: boolean }
const NO_PAD: Pad = { l: 0, t: 0, r: 0, b: 0 };

export function clampView({ x, y, k }: View, size: Size = PICTURE, pad: Pad = NO_PAD): View {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, k));
  const p = pad.always || zoom > 1.01 ? pad : NO_PAD;
  return { x: Math.min(size.w - (size.w - p.r) / zoom, Math.max(0 - p.l / zoom, x)), y: Math.min(size.h - (size.h - p.b) / zoom, Math.max(0 - p.t / zoom, y)), k: zoom };
}
/** Zoom so that the picture point `at` stays under the finger. */
export function zoomAt(view: View, factor: number, at: { x: number; y: number }, size: Size = PICTURE, pad?: Pad): View {
  const k = Math.min(MAX_ZOOM, Math.max(1, view.k * factor));
  const ratio = view.k / k;
  return clampView({ x: at.x - (at.x - view.x) * ratio, y: at.y - (at.y - view.y) * ratio, k }, size, pad);
}
export const pan = (view: View, dx: number, dy: number, pad?: Pad): View => clampView({ ...view, x: view.x - dx, y: view.y - dy }, PICTURE, pad);
export const middle = (view: View, size: Size = PICTURE) => ({ x: view.x + size.w / view.k / 2, y: view.y + size.h / view.k / 2 });
export const viewBoxOf = (view: View, size: Size = PICTURE) => `${view.x.toFixed(2)} ${view.y.toFixed(2)} ${(size.w / view.k).toFixed(2)} ${(size.h / view.k).toFixed(2)}`;
