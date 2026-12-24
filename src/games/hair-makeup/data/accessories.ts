import { icon, type IconName } from "../../../shared/art/icons";
import { circle, darken, edge, ellipse, group, heartPath, lighten, line, path, rect, soften, starPath } from "../../../shared/art/svg";

export type AccessoryKind = "clips" | "hats" | "glasses";
export interface Accessory {
  id: string;
  label: string;
  kind: AccessoryKind;
  colour: string;
  /** Where it lands on the character, in picture units. Clips take turns between a few spots. */
  at?: readonly [x: number, y: number, turn?: number];
  /** Drawn around 0 0, in picture units. */
  draw: (colour: string) => string;
  /** The part to show on its button. */
  box: string;
}
/** One accessory being worn. */
export interface Worn {
  id: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  colour?: string;
}
export const CLIP_SPOTS: readonly (readonly [number, number, number])[] = [[118, 128, -24], [366, 116, 20], [214, 62, -6], [96, 214, -10], [398, 208, 12], [300, 66, 10]];
export const MOST_WORN = 12;
export const ACCESSORY_COLOURS = ["#F07FA8", "#9C86D9", "#5FC9C3", "#6FB4F0", "#FFD66B", "#EE6B7B", "#7ED6A5", "#FFFFFF", "#FFB26B", "#3E3A5C"];

const ink = (colour: string) => `stroke="${edge(colour)}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
const from = (name: IconName, size = 62) => (colour: string) => group(`scale(${size / 100}) translate(-50 -50)`, icon(name, { colour }));
const clip = (id: string, label: string, name: IconName, colour: string, size?: number): Accessory => ({ id, label, kind: "clips", colour, draw: from(name, size), box: "-40 -40 80 80" });

/** A band that follows the top of her head, from ear to ear. */
const BAND = "M-158 62C-150 -30 -72 -66 0 -66S146 -34 160 54";
const band = (colour: string, width = 17) => line(BAND, edge(colour), width + 5, 'stroke-linecap="round" fill="none"') + line(BAND, colour, width, 'stroke-linecap="round" fill="none"') + line("M-128 6C-108 -36 -52 -58 0 -59", lighten(colour, 0.6), 4, 'stroke-linecap="round" fill="none" opacity=".8"');
const petals = (x: number, y: number, colour: string, s = 1) => [0, 72, 144, 216, 288].map((a) => circle(x + 11 * s * Math.cos((a * Math.PI) / 180), y + 11 * s * Math.sin((a * Math.PI) / 180), 9 * s, colour, ink(colour))).join("") + circle(x, y, 6.5 * s, "#FFD66B", ink("#FFD66B"));
const bandPoint = (t: number) => { const a = Math.PI * (1 - t); return [156 * Math.cos(a), 62 - 128 * Math.sin(a) ** 0.72] as const; };
const HAT_BOX = "-176 -140 352 230";

export const ACCESSORIES: Accessory[] = [
  clip("bow", "Bow", "bow", "#F07FA8", 74), clip("star", "Star", "star", "#FFD66B"), clip("heart", "Heart", "heart", "#EE6B7B", 54), clip("flower", "Flower", "flower", "#F6B8CC"),
  clip("butterfly", "Butterfly", "butterfly", "#9C86D9", 66), clip("strawberry", "Strawberry", "strawberry", "#EE6B7B", 56), clip("cherry", "Cherry", "cherry", "#EE6B7B", 56), clip("gem", "Gem", "gem", "#5FC9C3", 50),
  clip("moon", "Moon", "moon", "#FFD66B", 56), clip("cloud", "Cloud", "cloud", "#FFFFFF", 62), clip("snowflake", "Snowflake", "snowflake", "#9FD3F2", 58), clip("shell", "Shell", "shell", "#F6B8CC", 56), clip("rainbow", "Rainbow", "rainbow", "#F6B8CC", 64),
  { id: "snap-clip", label: "Snap clip", kind: "clips", colour: "#5FC9C3", box: "-46 -40 92 80", draw: (k) => path("M-38 0C-38 -15 -16 -17 2 -11L34 -5Q42 0 34 5L2 11C-16 17 -38 15 -38 0Z", k, ink(k)) + path("M-28 0C-28 -7 -12 -8 0 -5L18 0L0 5C-12 8 -28 7 -28 0Z", darken(k, 0.25)) + line("M-26 -8Q-14 -12 0 -8", "#fff", 3, 'stroke-linecap="round" fill="none" opacity=".7"') },
  { id: "pearl-slide", label: "Pearl slide", kind: "clips", colour: "#FFFFFF", box: "-46 -40 92 80", draw: (k) => rect(-42, -4, 84, 8, 4, "#FFD66B", ink("#FFD66B")) + [-32, -16, 0, 16, 32].map((x) => circle(x, 0, 9, k === "#FFFFFF" ? "#FFF8F2" : k, ink("#D8C6DA")) + circle(x - 3, -3, 2.6, "#fff", 'stroke="none"')).join("") },
  { id: "bobble", label: "Bobbles", kind: "clips", colour: "#F07FA8", box: "-40 -40 80 80", draw: (k) => line("M-14 0Q0 14 14 0", edge(k), 7, 'stroke-linecap="round" fill="none"') + [-15, 15].map((x) => circle(x, -3, 14, k, ink(k)) + circle(x - 5, -8, 4, "#fff", 'stroke="none" opacity=".8"')).join("") },
  { id: "headband", label: "Headband", kind: "hats", colour: "#F07FA8", at: [248, 82], box: HAT_BOX, draw: (k) => band(k) },
  { id: "bow-band", label: "Bow headband", kind: "hats", colour: "#9C86D9", at: [248, 82], box: HAT_BOX, draw: (k) => band(k) + group("translate(74 -58) rotate(18) scale(1.02) translate(-50 -50)", icon("bow", { colour: k })) },
  { id: "tiara", label: "Tiara", kind: "hats", colour: "#FFD66B", at: [248, 40, -3], box: "-110 -80 220 130", draw: (k) => path("M-96 26C-92 6 -88 -8 -84 -18Q-66 6 -50 4Q-46 -22 -40 -34Q-20 -6 -14 -8Q-6 -34 0 -62Q6 -34 14 -8Q20 -6 40 -34Q46 -22 50 4Q66 6 84 -18Q88 -8 96 26C60 6 30 0 0 0S-60 6 -96 26Z", k, ink(k)) + path(heartPath(0, -16, 11), "#F07FA8", ink("#F07FA8")) + [[-84, -20], [84, -20], [-40, -36], [40, -36], [0, -64]].map(([x, y]) => circle(x, y, 6, "#FFF8F2", ink("#D8C6DA"))).join("") + [-46, 46].map((x) => circle(x, -10, 6, "#5FC9C3", ink("#5FC9C3"))).join("") },
  { id: "crown", label: "Crown", kind: "hats", colour: "#FFD66B", at: [250, 2, -3], box: "-80 -80 160 160", draw: from("crown", 140) },
  { id: "flower-crown", label: "Flower crown", kind: "hats", colour: "#F6B8CC", at: [248, 82], box: HAT_BOX, draw: (k) => line(BAND, "#6CC48F", 8, 'stroke-linecap="round" fill="none"') + Array.from({ length: 11 }, (_, i) => { const [x, y] = bandPoint((i + 0.4) / 10.8); return ellipse(x + 13, y - 10, 11, 5.5, "#7ED6A5", `${ink("#7ED6A5")} transform="rotate(${i * 25 - 70} ${x + 13} ${y - 10})"`) + petals(x, y, i % 3 === 1 ? "#FFFFFF" : i % 3 ? lighten(k, 0.4) : k, i % 2 ? 1 : 1.25); }).join("") },
  { id: "cat-ears", label: "Cat ears", kind: "hats", colour: "#3E3A5C", at: [248, 82], box: HAT_BOX, draw: (k) => band(k, 11) + [-1, 1].map((s) => path(`M${s * 128} -22L${s * 118} -112L${s * 52} -62Z`, k, ink(k)) + path(`M${s * 112} -40L${s * 109} -92L${s * 72} -62Z`, "#F6B8CC", ink("#F6B8CC"))).join("") },
  { id: "bunny-ears", label: "Bunny ears", kind: "hats", colour: "#FFFFFF", at: [248, 82], box: "-176 -190 352 280", draw: (k) => band(k, 11) + [-1, 1].map((s) => ellipse(s * 66, -112, 24, 62, k, `${ink(k)} transform="rotate(${s * 12} ${s * 66} -112)"`) + ellipse(s * 66, -108, 11, 44, "#F6B8CC", `transform="rotate(${s * 12} ${s * 66} -112)"`)).join("") },
  { id: "horn", label: "Unicorn horn", kind: "hats", colour: "#FFD66B", at: [262, 66, 3], box: "-90 -130 180 170", draw: (k) => path("M-20 16L0 -112L22 16Q0 26 -20 16Z", k, ink(k)) + line("M-16 -8L19 2M-12 -36L14 -26M-7 -62L9 -54M-4 -84L6 -80", edge(k), 3, 'stroke-linecap="round" fill="none"') + petals(-34, 18, "#F6B8CC", 1.35) + petals(38, 18, "#C3B6EE", 1.35) + petals(2, 24, "#FFFFFF", 1.35) },
  { id: "party-hat", label: "Party hat", kind: "hats", colour: "#5FC9C3", at: [292, 6, 14], box: "-70 -100 140 150", draw: (k) => path("M-52 40L0 -76L52 40Q0 58 -52 40Z", k, ink(k)) + [[-14, -6], [16, 6], [-20, 28], [6, 32], [2, -36]].map(([x, y], i) => path(starPath(x, y, 9), i % 2 ? "#FFD66B" : "#FFFFFF")).join("") + circle(0, -80, 13, "#F07FA8", ink("#F07FA8")) },
  { id: "round-glasses", label: "Round glasses", kind: "glasses", colour: "#EE6B7B", at: [239, 256, -8.6], box: "-140 -80 280 160", draw: (k) => `<g fill="#DDF6FF" fill-opacity=".22">${[-67, 67].map((x) => `<circle cx="${x}" cy="0" r="47" stroke="${edge(k)}" stroke-width="10"/><circle cx="${x}" cy="0" r="47" stroke="${k}" stroke-width="6"/>`).join("")}</g>` + line("M-20 -6Q0 -18 20 -6M-114 -6L-128 -10M114 -6L128 -10", k, 6, 'stroke-linecap="round" fill="none"') },
  { id: "heart-glasses", label: "Heart glasses", kind: "glasses", colour: "#F07FA8", at: [239, 258, -8.6], box: "-140 -80 280 160", draw: (k) => [-66, 66].map((x) => path(heartPath(x, 2, 50), k, `fill-opacity=".38" stroke="${k}" stroke-width="8" stroke-linejoin="round"`) + line(`M${x - 26} -14Q${x - 22} -28 ${x - 10} -28`, "#fff", 5, 'stroke-linecap="round" fill="none" opacity=".85"')).join("") + line("M-16 -8Q0 -16 16 -8", k, 7, 'stroke-linecap="round" fill="none"') },
  { id: "star-glasses", label: "Star glasses", kind: "glasses", colour: "#FFD66B", at: [239, 256, -8.6], box: "-140 -80 280 160", draw: (k) => [-68, 68].map((x) => path(starPath(x, 2, 62), k, `fill-opacity=".34" stroke="${edge(k)}" stroke-width="9" stroke-linejoin="round"`) + path(starPath(x, 2, 62), "none", `stroke="${k}" stroke-width="5" stroke-linejoin="round"`)).join("") + line("M-18 -8Q0 -16 18 -8", k, 6, 'stroke-linecap="round" fill="none"') },
];
export const accessoryById = (id: string) => ACCESSORIES.find((a) => a.id === id);

const DRAWN = new Map<string, string>();
/** What an accessory looks like, drawn around 0 0. */
export function accessoryArt(id: string, colour?: string): string {
  const item = accessoryById(id);
  if (!item) return "";
  const key = `${id}|${colour ?? item.colour}`;
  if (!DRAWN.has(key)) DRAWN.set(key, item.kind === "clips" ? item.draw(colour ?? item.colour) : soften(item.draw(colour ?? item.colour)));
  return DRAWN.get(key)!;
}
export const wornTransform = (w: Worn) => `translate(${w.x} ${w.y}) rotate(${w.rotation}) scale(${w.scale})`;
export const wornMarkup = (worn: Worn[] = []) => worn.map((w) => group(wornTransform(w), accessoryArt(w.id, w.colour))).join("");

/** Puts one on. A new hat or pair of glasses replaces the old one; clips add up. */
export function putOn(worn: Worn[], id: string): Worn[] {
  const item = accessoryById(id);
  if (!item) return worn;
  const kept = item.kind === "clips" ? worn : worn.filter((w) => accessoryById(w.id)?.kind !== item.kind);
  if (kept.length >= MOST_WORN) return worn;
  const taken = (spot: readonly number[]) => kept.some((w) => Math.hypot(w.x - spot[0], w.y - spot[1]) < 24);
  const clips = kept.length;
  const [x, y, rotation = 0] = item.at ?? CLIP_SPOTS.find((s) => !taken(s)) ?? [170 + ((clips * 47) % 160), 90 + ((clips * 31) % 60), 0];
  return [...kept, { id, x, y, scale: 1, rotation }];
}
