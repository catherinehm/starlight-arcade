import { type CSSProperties, type PointerEvent as ReactPointerEvent, useRef, useState } from "react";
import { clampPinch, FITTED, pinchAt, type PinchView, type Spot } from "./pinch";

const TAP_SLOP = 10;

/** Two fingers zoom, one finger slides once zoomed in, and a still finger is a tap. */
export function usePinch({ max = 4, pad = 0, onTap }: { max?: number; pad?: number; onTap?: (at: Spot) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<PinchView>(FITTED);
  const [moving, setMoving] = useState(false);
  const fingers = useRef(new Map<number, Spot>());
  const mode = useRef<"idle" | "press" | "pan" | "pinch">("idle");
  const from = useRef<Spot>({ x: 0, y: 0 });
  /** True once the latest touch has slid or pinched, so it is not also a tap. */
  const slid = useRef(false);

  const size = () => ({ w: box.current?.offsetWidth ?? 1, h: box.current?.offsetHeight ?? 1 });
  /** The box may itself be drawn scaled, so screen pixels are turned into its own units. */
  const units = () => (box.current ? box.current.getBoundingClientRect().width / box.current.offsetWidth : 1) || 1;
  const local = (p: Spot): Spot => {
    const r = box.current!.getBoundingClientRect();
    return { x: (p.x - r.left) / units(), y: (p.y - r.top) / units() };
  };
  const hold = (id: number) => {
    try {
      box.current?.setPointerCapture(id);
    } catch {
      /* the finger has already gone */
    }
  };

  const onPointerDown = (event: ReactPointerEvent) => {
    // The first finger of a new touch: forget any finger whose lift was never reported.
    if (event.isPrimary) fingers.current.clear();
    const p = { x: event.clientX, y: event.clientY };
    fingers.current.set(event.pointerId, p);
    if (fingers.current.size === 1) {
      mode.current = "press";
      from.current = p;
      slid.current = false;
      return;
    }
    mode.current = "pinch";
    slid.current = true;
    setMoving(true);
    for (const id of fingers.current.keys()) hold(id);
  };
  const onPointerMove = (event: ReactPointerEvent) => {
    const before = fingers.current.get(event.pointerId);
    if (!before) return;
    const now = { x: event.clientX, y: event.clientY };
    if (mode.current === "press") {
      if (Math.hypot(now.x - from.current.x, now.y - from.current.y) < TAP_SLOP) return;
      mode.current = "pan";
      slid.current = true;
      setMoving(true);
      hold(event.pointerId);
    }
    const s = units();
    const at = size();
    if (mode.current === "pan") setView((v) => clampPinch({ ...v, x: v.x + (now.x - before.x) / s, y: v.y + (now.y - before.y) / s }, at, max, pad));
    else if (mode.current === "pinch" && fingers.current.size >= 2) {
      const other = [...fingers.current].find(([id]) => id !== event.pointerId)![1];
      const factor = Math.hypot(now.x - other.x, now.y - other.y) / Math.max(1, Math.hypot(before.x - other.x, before.y - other.y));
      const centre = local({ x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 });
      setView((v) => {
        const zoomed = pinchAt(v, factor, centre, at, max, pad);
        return clampPinch({ ...zoomed, x: zoomed.x + (now.x - before.x) / 2 / s, y: zoomed.y + (now.y - before.y) / 2 / s }, at, max, pad);
      });
    }
    fingers.current.set(event.pointerId, now);
  };
  const finish = (event: ReactPointerEvent, cancelled: boolean) => {
    if (!fingers.current.delete(event.pointerId)) return;
    if (mode.current === "press" && !cancelled) onTap?.(from.current);
    // After a pinch, wait for every finger to lift before starting anything new.
    if (fingers.current.size > 0) return;
    mode.current = "idle";
    setMoving(false);
  };

  const style: CSSProperties = { transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`, transformOrigin: "0 0", ...(moving && { willChange: "transform" }) };
  return {
    box,
    view,
    style,
    moving,
    slid,
    reset: () => setView(FITTED),
    handlers: { onPointerDown, onPointerMove, onPointerUp: (e: ReactPointerEvent) => finish(e, false), onPointerCancel: (e: ReactPointerEvent) => finish(e, true) },
  };
}
