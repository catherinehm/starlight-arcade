import { circle, darken, ellipse, heartPath, line, path, rect, starPath, twinklePath } from "../../../shared/art/svg";

export const NAIL_PATTERNS_MIN = 15;
export interface NailPattern {
  id: string;
  /** How many colours the player chooses, with the starting colours. */
  defaults: string[];
  /** Belongs at the nail's tip, so it turns over with the nail. */
  tip?: boolean;
  /** Fills x -34..34, y -76..82; the nail shape clips it. `uid` keeps gradient names unique. */
  draw: (colours: string[], uid: string) => string;
}
const range = (from: number, to: number, step: number) => Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => from + i * step);
/** Offset rows, like bricks. */
const scatter = (dx: number, dy: number, draw: (x: number, y: number, i: number) => string) =>
  range(-72, 84, dy).flatMap((y, row) => range(-34 + (row % 2) * (dx / 2), 40, dx).map((x, col) => draw(x, y, row * 7 + col))).join("");

export const NAIL_PATTERNS: NailPattern[] = [
  { id: "stripes", defaults: ["snow-white"], draw: ([a]) => range(-90, 100, 16).map((y) => line(`M-40 ${y + 14}L40 ${y - 14}`, a, 6)).join("") },
  { id: "polka-dots", defaults: ["snow-white"], draw: ([a]) => scatter(17, 13, (x, y) => circle(x, y, 4, a)) },
  { id: "hearts", defaults: ["ruby-red"], draw: ([a]) => scatter(23, 18, (x, y) => path(heartPath(x, y, 7), a)) },
  { id: "stars", defaults: ["gold"], draw: ([a]) => scatter(26, 21, (x, y) => path(starPath(x, y, 8.5), a, `stroke="${darken(a, 0.2)}" stroke-width="1" stroke-linejoin="round"`)) },
  { id: "swirls", defaults: ["violet", "snow-white"], draw: ([a, b]) => scatter(30, 25, (x, y, i) => line(`M${x} ${y}c4 -5 9 1 5 6c-6 6 -16 1 -13 -8c3 -10 20 -11 23 1`, i % 2 ? a : b, 3.2, 'stroke-linecap="round"')) },
  { id: "ombre", tip: true, defaults: ["violet"], draw: ([a], uid) => `<linearGradient id="${uid}o" x1="0" y1="0" x2="0" y2="1"><stop offset=".15" stop-color="${a}"/><stop offset=".85" stop-color="${a}" stop-opacity="0"/></linearGradient>${rect(-40, -76, 80, 160, 0, `url(#${uid}o)`)}` },
  { id: "glitter-tips", tip: true, defaults: ["gold"], draw: ([a]) => scatter(9, 6, (x, y, i) => (y > 26 - ((i * 13) % 34) ? "" : i % 5 === 0 ? path(twinklePath(x, y, 6), "#fff") : circle(x, y, 2.6, a))) },
  { id: "french-tips", tip: true, defaults: ["snow-white"], draw: ([a]) => path("M-40 -80H40V-6Q0 22 -40 -6Z", a) },
  { id: "checkers", defaults: ["jet-black"], draw: ([a]) => range(-76, 84, 12).flatMap((y, r) => range(-36 + (r % 2) * 12, 38, 24).map((x) => rect(x, y, 12, 12, 0, a))).join("") },
  { id: "waves", defaults: ["snow-white", "teal"], draw: ([a, b]) => range(-76, 90, 13).map((y, i) => line(`M-40 ${y}q10 -10 20 0t20 0t20 0t20 0`, i % 2 ? a : b, 5)).join("") },
  { id: "zigzags", defaults: ["snow-white", "hot-pink"], draw: ([a, b]) => range(-76, 90, 15).map((y, i) => line(`M-42 ${y}l12 10l12 -10l12 10l12 -10l12 10l12 -10l12 10`, i % 2 ? a : b, 5)).join("") },
  { id: "confetti", defaults: ["sunshine", "teal", "hot-pink"], draw: (c) => scatter(15, 11, (x, y, i) => rect(x - 4, y - 2, 9, 4, 2, c[i % 3], `transform="rotate(${(i * 67) % 180} ${x} ${y})"`)) },
  { id: "gingham", defaults: ["ruby-red"], draw: ([a]) => range(-76, 84, 20).map((y) => rect(-40, y, 80, 10, 0, a, 'opacity=".5"')).join("") + range(-35, 40, 20).map((x) => rect(x, -80, 10, 166, 0, a, 'opacity=".5"')).join("") },
  { id: "marble", defaults: ["silver", "midnight-navy"], draw: ([a, b]) => line("M-34 -50C-6 -40 -20 -12 8 -4S22 30 36 34M-30 0C-10 8 -18 34 2 48S10 74 20 80M6 -76C2 -52 26 -44 34 -26", a, 6, 'opacity=".8"') + line("M-34 -46C-8 -36 -18 -10 8 -1S20 32 36 38M-6 40Q-20 50 -34 48M14 -30Q0 -30 -10 -44", b, 1.8, 'opacity=".75"') },
  { id: "galaxy", defaults: ["violet", "electric-magenta"], draw: ([a, b]) => rect(-40, -80, 80, 170, 0, "#1B1B44") + ellipse(-10, -20, 34, 20, a, 'opacity=".65" transform="rotate(-35)"') + ellipse(12, 34, 32, 16, b, 'opacity=".55" transform="rotate(-30 12 34)"') + scatter(16, 14, (x, y, i) => (i % 3 ? circle(x + (i % 5), y, 1.4, "#fff") : path(twinklePath(x, y, 5), "#fff"))) },
  { id: "flowers", defaults: ["snow-white", "sunshine"], draw: ([a, b]) => scatter(26, 21, (x, y) => [0, 72, 144, 216, 288].map((t) => circle(x + 5 * Math.cos((t * Math.PI) / 180), y + 5 * Math.sin((t * Math.PI) / 180), 3.8, a)).join("") + circle(x, y, 3, b)) },
  { id: "leopard", defaults: ["chocolate", "tangerine"], draw: ([a, b]) => scatter(19, 15, (x, y, i) => `<g transform="rotate(${i * 50} ${x} ${y})">${ellipse(x, y, 4, 3, b)}${line(`M${x - 5} ${y + 3}a6 5 0 1 1 9 1`, a, 3, 'stroke-linecap="round"')}</g>`) },
  { id: "rainbow-stripes", defaults: ["hot-pink", "sunshine", "teal"], draw: (c) => range(-78, 84, 10).map((y, i) => rect(-40, y, 80, 10, 0, c[i % 3])).join("") },
];
const BY_ID = new Map(NAIL_PATTERNS.map((p) => [p.id, p]));
export const nailPattern = (id: string) => BY_ID.get(id);
