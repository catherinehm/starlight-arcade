import { circle, INK, line, path, rect, starPath } from "./svg.ts";

const wrap = (body: string) => `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
const w = (d: string) => line(d, INK, 10);
const gearTeeth = Array.from({ length: 8 }, (_, i) => rect(41, 6, 18, 24, 6, "#9C86D9", `transform="rotate(${i * 45} 50 50)"`)).join("");

/** Chunky interface symbols, drawn in a 0 0 100 100 box. */
export const UI_ICONS = {
  home: wrap(path("M8 50L50 12L92 50L84 58L50 28L16 58Z", "#F07FA8") + path("M22 52V86Q22 90 26 90H74Q78 90 78 86V52L50 28Z", "#FFF8EE") + path("M42 90V70Q50 60 58 70V90Z", "#9C86D9") + path("M50 56C42 50 44 43 50 47C56 43 58 50 50 56Z", "#F07FA8", 'stroke-width="2"')),
  gear: wrap(gearTeeth + circle(50, 50, 31, "#C3B6EE") + circle(50, 50, 12, "#FFF8EE")),
  music: wrap(path("M36 20L82 10V66A13 11 0 1 1 72 56V32L46 38V78A13 11 0 1 1 36 68Z", "#9C86D9")),
  sound: wrap(path("M12 38H30L52 18V82L30 62H12Z", "#5FC9C3") + line("M64 36Q74 50 64 64M76 24Q94 50 76 76", INK, 7)),
  close: wrap(w("M26 26L74 74M74 26L26 74")),
  back: wrap(w("M60 20L30 50L60 80")),
  next: wrap(w("M40 20L70 50L40 80")),
  up: wrap(w("M20 62L50 32L80 62")),
  down: wrap(w("M20 38L50 68L80 38")),
  play: wrap(path("M32 18L80 50L32 82Z", "#FFF8EE")),
  replay: wrap(line("M78 38A32 32 0 1 0 82 58", INK, 10) + path("M84 16V44H56Z", INK)),
  shuffle: wrap(line("M10 32H28L66 70H84M10 70H28L38 60M54 42L66 32H84", INK, 9) + path("M78 18L96 32L78 46Z", INK) + path("M78 56L96 70L78 84Z", INK)),
  lock: wrap(line("M32 48V34A18 18 0 0 1 68 34V48", INK, 9) + rect(20, 46, 60, 44, 12, "#FFD66B") + circle(50, 66, 6, INK)),
  undo: wrap(line("M24 40H60A20 20 0 0 1 60 80H40", INK, 10) + path("M34 18V62L8 40Z", INK)),
  erase: wrap(path("M40 84L12 56Q8 50 14 44L46 14Q52 10 58 16L86 44Q90 50 84 56L58 84Z", "#F6B8CC") + path("M40 84L12 56Q8 50 14 44L28 30L70 72L58 84Z", "#FFF8EE") + line("M30 90H90", INK, 6)),
  check: wrap(line("M18 52L42 76L84 28", INK, 14) + line("M18 52L42 76L84 28", "#7ED6A5", 7)),
  plus: wrap(w("M50 18V82M18 50H82")),
  minus: wrap(w("M18 50H82")),
  star: wrap(path(starPath(50, 54, 44), "#FFD66B")),
  starEmpty: wrap(path(starPath(50, 54, 44), "#E6F4F2")),
  bulb: wrap(path("M50 10C20 10 14 42 32 58Q36 64 36 72H64Q64 64 68 58C86 42 80 10 50 10Z", "#FFD66B") + rect(36, 72, 28, 18, 6, "#C3B6EE") + line("M42 50L50 40L58 50", INK, 4)),
  trash: wrap(path("M22 30H78L72 90H28Z", "#9FD3F2") + rect(14, 18, 72, 13, 6, "#9C86D9") + line("M42 44V76M58 44V76", INK, 5)),
  skip: wrap(path("M18 20L50 50L18 80Z", "#FFF8EE") + path("M50 20L82 50L50 80Z", "#FFF8EE")),
  rotate: wrap(rect(12, 34, 76, 52, 8, "#FFF8EE") + rect(20, 42, 60, 36, 4, "#8FE3DC") + line("M30 22Q50 6 70 22", INK, 6) + path("M66 10L82 24L62 28Z", INK)),
};
export type UiIconName = keyof typeof UI_ICONS;
