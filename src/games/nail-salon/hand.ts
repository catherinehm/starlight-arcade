import { group, INK, path, rect, twinklePath } from "../../shared/art/svg";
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
  thumbnailDataUrl: string;
}

export const BARE = "shell-pink";
export const plainNail = (shape: NailShape = "round"): NailStyle => ({ shape, baseColour: BARE, glitter: false, pattern: "none", patternColours: [], stickers: [] });
export const plainSet = (): NailSet => [plainNail(), plainNail(), plainNail(), plainNail(), plainNail()];

/** Nail outlines around a shared cuticle; y runs from the tip (negative) to the cuticle. */
const CUTICLE = "V44C29 64 16 78 0 78S-29 64 -29 44";
export const NAIL_PATHS: Record<NailShape, string> = {
  round: `M-29 0C-29 -34 29 -34 29 0${CUTICLE}Z`,
  square: `M-29 -20Q-29 -30 -19 -30H19Q29 -30 29 -20${CUTICLE}Z`,
  oval: `M-29 14C-29 -58 29 -58 29 14${CUTICLE}Z`,
  almond: `M-29 22C-29 -14 -14 -56 0 -56S29 -14 29 22${CUTICLE}Z`,
  stiletto: `M-29 26C-27 -10 -8 -60 0 -74C8 -60 27 -10 29 26${CUTICLE}Z`,
};

export interface Finger {
  name: string;
  x: number;
  y: number;
  turn: number;
  width: number;
  length: number;
}
/** x, y is the middle of each fingertip. */
export const FINGERS: Finger[] = [
  { name: "Thumb", x: 124, y: 372, turn: -48, width: 92, length: 210 },
  { name: "Pointer", x: 226, y: 172, turn: -13, width: 86, length: 260 },
  { name: "Middle", x: 338, y: 122, turn: -3, width: 88, length: 290 },
  { name: "Ring", x: 446, y: 150, turn: 7, width: 86, length: 270 },
  { name: "Little", x: 556, y: 232, turn: 19, width: 78, length: 220 },
];
export const HAND_VIEWBOX = "40 24 580 606";
const SKIN = "#FBD9C0";
const PALM = "M200 400C196 340 250 330 330 330H440C530 330 560 350 552 430C548 520 508 552 500 640H288C284 560 214 520 200 400Z";

const fingerShape = (f: Finger, fill: string, extra: string) => rect(-f.width / 2, -14, f.width, f.length, f.width / 2, fill, `transform="translate(${f.x} ${f.y}) rotate(${f.turn})" ${extra}`);

/** The plain cartoon hand: one smooth outline, nothing drawn on the back. */
export const HAND_MARKUP =
  FINGERS.map((f) => fingerShape(f, INK, `stroke="${INK}" stroke-width="12"`)).join("") +
  path(PALM, INK, `stroke="${INK}" stroke-width="12" stroke-linejoin="round"`) +
  FINGERS.map((f) => fingerShape(f, SKIN, "")).join("") +
  path(PALM, SKIN);

const GLITTER = Array.from({ length: 34 }, (_, i) => {
  const x = -27 + ((i * 41) % 55);
  const y = -66 + ((i * 59) % 140);
  return path(twinklePath(x, y, 2.5 + (i % 3) * 1.6), i % 3 ? "#fff" : "#FFE9A8", 'opacity=".9"');
}).join("");

export const stickerMarkup = (s: StickerPlacement) => group(`translate(${s.x} ${s.y}) rotate(${s.rotation}) scale(${(s.scale * 34) / 100}) translate(-50 -50)`, stickerArt(s.stickerId));

/** One nail without its stickers. `uid` must be unique in the page. */
export function nailMarkup(nail: NailStyle, uid: string): string {
  const d = NAIL_PATHS[nail.shape];
  const pattern = nailPattern(nail.pattern);
  return (
    `<clipPath id="${uid}"><path d="${d}"/></clipPath>` +
    path(d, nailHex(nail.baseColour)) +
    `<g clip-path="url(#${uid})">${pattern ? pattern.draw(nail.patternColours.map(nailHex), uid) : ""}${nail.glitter ? GLITTER : ""}${path("M-18 -8Q-21 20 -17 42", "none", 'stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"')}</g>` +
    path(d, "none", `stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"`)
  );
}

export const nailTransform = (f: Finger) => `translate(${f.x} ${f.y}) rotate(${f.turn}) scale(${f.width / 86})`;

export function handPicture(nails: NailSet, uid: string): string {
  return HAND_MARKUP + nails.map((nail, i) => group(nailTransform(FINGERS[i]), nailMarkup(nail, `${uid}${i}`) + nail.stickers.map(stickerMarkup).join(""))).join("");
}
