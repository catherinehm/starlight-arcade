import { circle, edge, heartPath, line, path, rect, starPath } from "./svg.ts";

/** Interface pictures are cream shapes with a soft teal shadow, like the painted buttons. */
const CREAM = "#FFFDF4";
const wrap = (body: string) => `<g transform="translate(0 4)" opacity=".28" fill="#14535f" stroke="#14535f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body.replaceAll(/(fill|stroke)="#[0-9a-fA-F]{6}"/g, "")}</g><g stroke="${CREAM}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
const glyph = (body: string) => `<g stroke="${CREAM}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
const w = (d: string) => line(d, CREAM, 13);
const solid = (d: string) => path(d, CREAM);
const star = (fill: string) => `<g stroke="${edge(fill)}" stroke-width="4" stroke-linejoin="round">${path(starPath(50, 54, 44, 25), fill)}${path("M50 20L42 40L24 44", "none", 'stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"')}</g>`;

/** Chunky interface symbols, drawn in a 0 0 100 100 box. */
export const UI_ICONS = {
  home: glyph(solid("M8 50L50 12L92 50L84 58L50 28L16 58Z") + solid("M22 56V84Q22 90 28 90H72Q78 90 78 84V56L50 32Z") + path(heartPath(50, 64, 14), "#45BDB8", 'stroke="none"')),
  gear: glyph(Array.from({ length: 8 }, (_, i) => rect(42, 8, 16, 22, 5, CREAM, `transform="rotate(${i * 45} 50 50)"`)).join("") + circle(50, 50, 28, CREAM) + circle(50, 50, 11, "#9C7BD3", 'stroke="none"')),
  music: glyph(solid("M36 20L82 10V66A13 11 0 1 1 72 56V32L46 38V78A13 11 0 1 1 36 68Z")),
  sound: glyph(solid("M12 38H30L52 18V82L30 62H12Z") + line("M64 36Q74 50 64 64M76 24Q94 50 76 76", CREAM, 8)),
  close: wrap(w("M26 26L74 74M74 26L26 74")),
  back: wrap(w("M60 20L30 50L60 80")),
  next: wrap(w("M40 20L70 50L40 80")),
  up: wrap(w("M20 62L50 32L80 62")),
  down: wrap(w("M20 38L50 68L80 38")),
  play: wrap(solid("M32 18L80 50L32 82Z")),
  replay: wrap(line("M78 38A32 32 0 1 0 82 58", CREAM, 12) + solid("M84 16V44H56Z")),
  shuffle: wrap(line("M10 32H28L66 70H84M10 70H28L38 60M54 42L66 32H84", CREAM, 11) + solid("M78 18L96 32L78 46Z") + solid("M78 56L96 70L78 84Z")),
  lock: glyph(line("M32 48V34A18 18 0 0 1 68 34V48", CREAM, 11) + rect(20, 46, 60, 44, 12, CREAM) + circle(50, 64, 7, "#8F6CC8", 'stroke="none"') + rect(46, 66, 8, 14, 3, "#8F6CC8", 'stroke="none"')),
  undo: wrap(line("M24 40H60A20 20 0 0 1 60 80H40", CREAM, 12) + solid("M34 18V62L8 40Z")),
  erase: glyph(solid("M40 84L12 56Q8 50 14 44L46 14Q52 10 58 16L86 44Q90 50 84 56L58 84Z") + path("M40 80L16 56L30 42L58 70L50 80Z", "#F6B8CC", 'stroke="none"') + line("M30 92H90", CREAM, 6)),
  check: wrap(w("M18 52L42 76L84 28")),
  plus: wrap(w("M50 18V82M18 50H82")),
  minus: wrap(w("M18 50H82")),
  star: star("#FFC93C"),
  starEmpty: `<g stroke="#B9A3DD" stroke-width="4" stroke-dasharray="9 7" stroke-linejoin="round">${path(starPath(50, 54, 44, 25), "#FFF9EA")}</g>`,
  bulb: glyph(solid("M50 10C20 10 14 42 32 58Q36 64 36 72H64Q64 64 68 58C86 42 80 10 50 10Z") + rect(36, 76, 28, 14, 6, CREAM) + line("M42 50L50 40L58 50", "#E8A93A", 5)),
  trash: glyph(solid("M22 32H78L72 90H28Z") + rect(14, 18, 72, 11, 6, CREAM) + line("M42 46V76M58 46V76", "#8F6CC8", 6)),
  skip: wrap(solid("M18 20L50 50L18 80Z") + solid("M50 20L82 50L50 80Z")),
  rotate: glyph(rect(12, 34, 76, 52, 8, CREAM) + rect(20, 42, 60, 36, 4, "#8FE3DC", 'stroke="none"') + line("M30 22Q50 6 70 22", CREAM, 6) + solid("M66 10L82 24L62 28Z")),
};
export type UiIconName = keyof typeof UI_ICONS;
