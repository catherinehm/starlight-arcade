import { type PointerEvent as ReactPointerEvent, useRef, useState } from "react";
import { svgPoint } from "../../shared/ui/svgPoint";
import { clampView, middle, type Pad, pan, PICTURE, START_VIEW, type View, zoomAt } from "./zoom";

export interface Point { x: number; y: number }
interface Options {
  onTap: (at: Point, target: Element) => void;
  /** When set, one finger draws instead of panning. */
  draw?: { start: (at: Point) => void; move: (at: Point) => void; end: () => void; cancel: () => void };
  pad?: Pad;
}
const TAP_SLOP = 12;

/** Tap, one-finger pan (or draw) and two-finger pinch on an SVG picture. */
export function usePanZoom({ onTap, draw, pad }: Options) {
  const svg = useRef<SVGSVGElement>(null);
  const [view, setView] = useState<View>(START_VIEW);
  const fingers = useRef(new Map<number, Point>());
  const gesture = useRef<{ mode: "press" | "pan" | "draw" | "pinch" | "idle"; from: Point; target: Element | null }>({ mode: "idle", from: { x: 0, y: 0 }, target: null });

  const toPicture = (p: Point): Point => (svg.current ? svgPoint(svg.current, p) : p);
  /** Screen pixels in one picture unit. */
  const scale = () => (svg.current ? svgPoint(svg.current, { x: 0, y: 0 }).scale : 1);

  const onPointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    // The first finger of a new touch: forget any finger whose lift was never reported.
    if (event.isPrimary && fingers.current.size > 0) {
      if (gesture.current.mode === "draw") draw?.cancel();
      fingers.current.clear();
    }
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* the pointer has already gone */
    }
    const p = { x: event.clientX, y: event.clientY };
    fingers.current.set(event.pointerId, p);
    if (fingers.current.size === 1) {
      gesture.current = { mode: draw ? "draw" : "press", from: p, target: event.target as Element };
      draw?.start(toPicture(p));
    } else {
      if (gesture.current.mode === "draw") draw?.cancel();
      gesture.current.mode = "pinch";
    }
  };
  const onPointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    const before = fingers.current.get(event.pointerId);
    if (!before) return;
    const now = { x: event.clientX, y: event.clientY };
    const g = gesture.current;
    if (g.mode === "pinch" && fingers.current.size >= 2) {
      const other = [...fingers.current].find(([id]) => id !== event.pointerId)![1];
      const factor = Math.hypot(now.x - other.x, now.y - other.y) / Math.max(1, Math.hypot(before.x - other.x, before.y - other.y));
      const centre = toPicture({ x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 });
      const s = scale();
      setView((v) => pan(zoomAt(v, factor, centre, PICTURE, pad), (now.x - before.x) / 2 / s, (now.y - before.y) / 2 / s, pad));
    } else if (g.mode === "draw") {
      draw?.move(toPicture(now));
    } else if (g.mode === "press" || g.mode === "pan") {
      if (g.mode === "press" && Math.hypot(now.x - g.from.x, now.y - g.from.y) < TAP_SLOP) return;
      g.mode = "pan";
      const s = scale();
      setView((v) => pan(v, (now.x - before.x) / s, (now.y - before.y) / s, pad));
    }
    fingers.current.set(event.pointerId, now);
  };
  const finish = (event: ReactPointerEvent<SVGSVGElement>, cancelled: boolean) => {
    if (!fingers.current.delete(event.pointerId)) return;
    const g = gesture.current;
    if (g.mode === "press" && !cancelled && g.target) onTap(toPicture(g.from), g.target);
    if (g.mode === "draw") (cancelled ? draw?.cancel : draw?.end)?.();
    // After a pinch, wait for every finger to lift before starting anything new.
    if (g.mode !== "pinch" || fingers.current.size === 0) g.mode = "idle";
  };

  return {
    svg,
    view,
    scale,
    zoomBy: (factor: number) => setView((v) => (v.k * factor <= 1.01 ? START_VIEW : zoomAt(v, factor, middle(v), PICTURE, pad))),
    reset: () => setView(clampView(START_VIEW)),
    handlers: { onPointerDown, onPointerMove, onPointerUp: (e: ReactPointerEvent<SVGSVGElement>) => finish(e, false), onPointerCancel: (e: ReactPointerEvent<SVGSVGElement>) => finish(e, true) },
  };
}
