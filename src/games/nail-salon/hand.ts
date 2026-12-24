import { designUrl } from "../../shared/art/design";
import { darken, group, lighten, path, twinklePath } from "../../shared/art/svg";
import type { StickerPlacement } from "../../shared/types";
import { nailHex } from "./data/colours";
import { nailPattern } from "./data/patterns";
import { stickerArt } from "./data/stickers";

export const NAIL_SHAPES = ["round", "square", "almond", "oval", "stiletto"] as const;
export type NailShape = (typeof NAIL_SHAPES)[number];

export interface NailStyle {
  shape: NailShape;
  baseColour: string;
  glitter: boolean;
  pattern: string;
  patternColours: string[];
  stickers: StickerPlacement[];
}
export type NailSet = [NailStyle, NailStyle, NailStyle, NailStyle, NailStyle];
export interface NailDesign {
  id: string;
  createdAt: string;
  nails: NailSet;
  /** Older saves hold a picture here. The shelf now draws the nails themselves. */
  thumbnailDataUrl: string;
}

export const BARE = "shell-pink";
export const plainNail = (shape: NailShape = "round"): NailStyle => ({ shape, baseColour: BARE, glitter: false, pattern: "none", patternColours: [], stickers: [] });
export const plainSet = (): NailSet => [plainNail(), plainNail(), plainNail(), plainNail(), plainNail()];
const middle = (stickerId: string, scale: number): StickerPlacement => ({ stickerId, x: 0, y: 22, scale, rotation: 0 });
/** The set painted in the approved picture, shown the first time the salon opens. */
export const showSet = (): NailSet => [
  { ...plainNail("oval"), baseColour: "jet-black", glitter: true, pattern: "stars", patternColours: ["gold"] },
  { ...plainNail(), baseColour: "ruby-red", stickers: [middle("rainbow", 1.75)] },
  { ...plainNail(), baseColour: "emerald", pattern: "stripes", patternColours: ["snow-white"] },
  { ...plainNail(), baseColour: "aqua", stickers: [middle("dumpling", 1.7)] },
  { ...plainNail(), baseColour: "electric-magenta", stickers: [middle("unicorn", 2.15)] },
];

/** Nail outlines around a shared cuticle; y runs from the tip (negative) to the cuticle. */
const CUTICLE = "V42C29 62 18 70 0 70S-29 62 -29 42";
export const NAIL_PATHS: Record<NailShape, string> = {
  round: `M-29 2C-29 -18 -18 -27 0 -27S29 -18 29 2${CUTICLE}Z`,
  square: `M-29 -16Q-29 -27 -18 -27H18Q29 -27 29 -16${CUTICLE}Z`,
  oval: `M-29 14C-29 -46 29 -46 29 14${CUTICLE}Z`,
  almond: `M-29 22C-29 -12 -14 -46 0 -46S29 -12 29 22${CUTICLE}Z`,
  stiletto: `M-29 26C-27 -8 -8 -50 0 -62C8 -50 27 -8 29 26${CUTICLE}Z`,
};

export interface Finger {
  name: string;
  /** Middle of the nail on the approved picture. */
  x: number;
  y: number;
  turn: number;
  scale: number;
  /** The four curled fingers point down, so their nails turn over. */
  down: boolean;
}
export const FINGERS: Finger[] = [
  { name: "Thumb", x: 347, y: 174, turn: 22, scale: 0.95, down: false },
  { name: "Pointer", x: 442, y: 254, turn: 5, scale: 0.98, down: true },
  { name: "Middle", x: 512, y: 289, turn: 10, scale: 1, down: true },
  { name: "Ring", x: 577, y: 327, turn: 13, scale: 0.97, down: true },
  { name: "Little", x: 635, y: 364, turn: 18, scale: 0.88, down: true },
];
/** The hand cut out of the approved picture, and where it sits there. */
export const HAND_ART = `<image href="${designUrl("hand-cut")}" x="266" y="62" width="476" height="632"/>`;
export const HAND_VIEWBOX = "256 62 496 632";

const GLITTER = Array.from({ length: 46 }, (_, i) => {
  const x = -27 + ((i * 41) % 55);
  const y = -66 + ((i * 59) % 142);
  return path(twinklePath(x, y, 1.6 + (i % 3) * 1.1), i % 3 ? "#fff" : "#FFE9A8", 'opacity=".85"');
}).join("");

export const stickerMarkup = (s: StickerPlacement) => group(`translate(${s.x} ${s.y}) rotate(${s.rotation}) scale(${(s.scale * 34) / 100}) translate(-50 -50)`, stickerArt(s.stickerId));
const TURN = "translate(0 44) scale(1 -1)";

/** One nail without its stickers. `uid` must be unique in the page. */
export function nailMarkup(nail: NailStyle, uid: string, down = false): string {
  const d = NAIL_PATHS[nail.shape];
  const colour = nailHex(nail.baseColour);
  const pattern = nailPattern(nail.pattern);
  const over = down ? `transform="${TURN}"` : "";
  const drawn = pattern ? pattern.draw(nail.patternColours.map(nailHex), uid) : "";
  return (
    `<clipPath id="${uid}"><path d="${d}" ${over}/></clipPath><linearGradient id="${uid}s"><stop stop-color="#fff" stop-opacity=".26"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>` +
    path(d, colour, over) +
    `<g clip-path="url(#${uid})">${pattern?.tip && down ? group(TURN, drawn) : drawn}${nail.glitter ? GLITTER : ""}<rect x="-32" y="-80" width="64" height="170" fill="url(#${uid}s)"/>${path("M-19 -14Q-22 10 -19 34", "none", 'stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".42"')}${path("M-19 48L-18.6 54", "none", 'stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"')}</g>` +
    path(d, "none", `${over} stroke="${darken(lighten(colour, 0.05), 0.42)}" stroke-width="2" stroke-linejoin="round"`)
  );
}

/** The same, backwards: from the whole picture to one nail's own units. */
export function toNail(f: Finger, { x, y }: { x: number; y: number }) {
  const turn = (-f.turn * Math.PI) / 180;
  const [dx, dy] = [(x - f.x) / f.scale, (y - f.y) / f.scale];
  return { x: dx * Math.cos(turn) - dy * Math.sin(turn), y: dx * Math.sin(turn) + dy * Math.cos(turn) + 22 };
}
export const nailTransform = (f: Finger) => `translate(${f.x} ${f.y}) rotate(${f.turn}) scale(${f.scale}) translate(0 -22)`;

export function handPicture(nails: NailSet, uid: string): string {
  return HAND_ART + nails.map((nail, i) => group(nailTransform(FINGERS[i]), nailMarkup(nail, `${uid}${i}`, FINGERS[i].down) + nail.stickers.map(stickerMarkup).join(""))).join("");
}
