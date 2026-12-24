import { designUrl } from "../../shared/art/design";
import { mix } from "../../shared/art/svg";

/**
 * The painted hair, eyes and skin are grey layers. Each is coloured once, here, and then reused as an ordinary picture.
 * (Colouring them with live SVG filters made iPhones run out of memory and close the page.)
 */
export interface Tint {
  layer: string;
  hex: string;
  /** Fades the layer in from one height to another, for the ends of short hair. */
  fade?: readonly [from: number, to: number];
}
const [W, H] = [640, 676];
/** The picture box the layers fill, in character units. */
export const LAYER = { w: 500, h: 528 };
const nameOf = ({ layer, hex, fade }: Tint) => `${layer}|${hex}|${fade?.join() ?? ""}`;

const urls = new Map<string, string>();
const greys = new Map<string, Promise<{ grey: Uint8Array; alpha: Uint8Array }>>();
const loaded = new Map<string, Uint8Array>();

export const tintUrl = (tint: Tint) => urls.get(nameOf(tint)) ?? "";
export const isReady = (tints: Tint[]) => tints.every((t) => urls.has(nameOf(t)));

/** Shades of one colour, from deep shadow through the colour itself to bright shine. */
export function ramp(hex: string): Uint8Array[] {
  const night = "#181A36";
  const steps = [mix(hex, night, 0.86), mix(hex, night, 0.42), hex, mix(hex, "#ffffff", 0.42), mix(hex, "#ffffff", 0.85)];
  return [1, 3, 5].map((from) => {
    const stops = steps.map((s) => Number.parseInt(s.slice(from, from + 2), 16));
    return Uint8Array.from({ length: 256 }, (_, v) => {
      const at = (v / 255) * 4;
      const i = Math.min(3, Math.floor(at));
      return Math.round(stops[i] + (stops[i + 1] - stops[i]) * (at - i));
    });
  });
}

/** One small surface does all the mixing, because Safari is slow to hand the memory of used ones back. */
let surface: { el: HTMLCanvasElement; c: CanvasRenderingContext2D; ink: ImageData } | undefined;
function canvas() {
  if (!surface) {
    const el = document.createElement("canvas");
    el.width = W;
    el.height = H;
    const c = el.getContext("2d", { willReadFrequently: true })!;
    surface = { el, c, ink: c.createImageData(W, H) };
  }
  return surface;
}
function grey(layer: string) {
  let one = greys.get(layer);
  if (!one) {
    one = (async () => {
      const image = new Image();
      image.src = designUrl(`g-${layer}`);
      await image.decode();
      const { c } = canvas();
      c.clearRect(0, 0, W, H);
      c.drawImage(image, 0, 0, W, H);
      const { data } = c.getImageData(0, 0, W, H);
      const [shade, alpha] = [new Uint8Array(W * H), new Uint8Array(W * H)];
      for (let i = 0; i < shade.length; i++) {
        shade[i] = data[i * 4];
        alpha[i] = data[i * 4 + 3];
      }
      loaded.set(layer, alpha);
      return { grey: shade, alpha };
    })();
    one.catch(() => greys.delete(layer));
    greys.set(layer, one);
  }
  return one;
}
async function make(tint: Tint): Promise<void> {
  const name = nameOf(tint);
  const { grey: shade, alpha } = await grey(tint.layer);
  const { el, c, ink } = canvas();
  const { data } = ink;
  data.fill(0);
  const [r, g, b] = ramp(tint.hex);
  for (let y = 0, i = 0; y < H; y++) {
    const k = tint.fade ? Math.min(1, Math.max(0, ((y * LAYER.h) / H - tint.fade[0]) / (tint.fade[1] - tint.fade[0]))) : 1;
    for (let x = 0; x < W; x++, i++) {
      if (!alpha[i]) continue;
      const v = shade[i];
      data[i * 4] = r[v];
      data[i * 4 + 1] = g[v];
      data[i * 4 + 2] = b[v];
      data[i * 4 + 3] = alpha[i] * k;
    }
  }
  c.putImageData(ink, 0, 0);
  const blob = await new Promise<Blob | null>((done) => el.toBlob(done));
  if (!blob) return;
  urls.set(name, URL.createObjectURL(blob));
  // Forget the oldest colours that are not on screen.
  for (const [old, url] of urls) {
    if (urls.size <= MOST_KEPT) break;
    if (old === name || document.querySelector(`image[href="${url}"]`)) continue;
    urls.delete(old);
    URL.revokeObjectURL(url);
  }
}
const MOST_KEPT = 140;
/** Colours every layer that is still missing, one at a time to stay light on small devices. */
export function prepare(tints: Tint[]): Promise<void> {
  // One girl after another: they share the mixing surface.
  queue = queue.then(() => prepareAll(tints), () => prepareAll(tints));
  return queue;
}
let queue: Promise<void> = Promise.resolve();
async function prepareAll(tints: Tint[]): Promise<void> {
  for (const tint of tints) {
    const name = nameOf(tint);
    if (!urls.has(name)) await make(tint);
  }
}
/** Is there any of this layer at a point of the character? */
export function covers(layer: string, x: number, y: number): boolean {
  const alpha = loaded.get(layer);
  const [px, py] = [Math.round((x / LAYER.w) * W), Math.round((y / LAYER.h) * H)];
  return Boolean(alpha && px >= 0 && py >= 0 && px < W && py < H && alpha[py * W + px] > 110);
}
