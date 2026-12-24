import { circle as c, darken, ellipse as e, face, group, heartPath, INK, lighten, line as l, type Mood, NS, path as p, soften, rect as r, starPath, twinklePath } from "./svg.ts";

export interface IconOptions {
  colour?: string;
  mood?: Mood;
}
type Draw = (colour: string, mood: Mood) => string;

const T = "#5FC9C3", A = "#8FE3DC", S = "#9FD3F2", V = "#C3B6EE", P = "#9C86D9", B = "#F6B8CC", C = "#FFF8EE", Y = "#FFD66B", G = "#7ED6A5";
const HOT = "#F07FA8", RED = "#EE6B7B", BRN = "#B9835A", TAN = "#F0C48E", GREY = "#C9D3E3", ORG = "#FFB26B", LEAF = "#6CC48F";
const shine = (x: number, y: number, s = 1) => e(x, y, 5 * s, 9 * s, "#fff", `${NS} opacity="0.65" transform="rotate(25 ${x} ${y})"`);
const ears = (col: string, kind: "cat" | "round" | "bunny") =>
  kind === "cat"
    ? p("M20 40L22 12L44 26Z", col) + p("M80 40L78 12L56 26Z", col) + p("M27 30L28 20L36 26Z", B, NS) + p("M73 30L72 20L64 26Z", B, NS)
    : kind === "round"
      ? c(24, 28, 13, col) + c(76, 28, 13, col) + c(24, 28, 6, B, NS) + c(76, 28, 6, B, NS)
      : e(35, 22, 9, 21, col, 'transform="rotate(-10 35 22)"') + e(65, 22, 9, 21, col, 'transform="rotate(10 65 22)"') + e(35, 22, 4, 13, B, `${NS} transform="rotate(-10 35 22)"`) + e(65, 22, 4, 13, B, `${NS} transform="rotate(10 65 22)"`);
const bowAt = (x: number, y: number, s: number, col: string) =>
  group(`translate(${x} ${y}) scale(${s})`, p("M0 0L-24 -15Q-30 0 -24 15Z", col) + p("M0 0L24 -15Q30 0 24 15Z", col) + c(0, 0, 7, darken(col)));

/** name: [default colour, drawing in a 100 x 100 box] */
const DEFS = {
  // ----- characters -----
  dumpling: [C, (k, m) => p("M10 66C10 40 34 26 50 26S90 40 90 66C90 82 74 86 50 86S10 82 10 66Z", k) + l("M50 26Q46 14 52 10M50 28Q36 30 32 42M50 28Q64 30 68 42M50 28V40", INK, 3) + shine(22, 56) + face(50, 62, 1.1, m)],
  unicorn: [V, (k, m) => p("M46 24L54 0L62 24Z", Y) + p("M26 30L22 10L42 22Z", C) + p("M74 30L78 10L60 22Z", C) + p("M50 18C22 18 14 40 16 58C18 80 34 92 50 92S82 80 84 58C86 40 78 18 50 18Z", C) + p("M50 16C30 10 8 26 10 56C12 66 20 60 20 50C34 50 40 36 50 34C46 26 50 20 50 16Z", k) + p("M50 16C62 12 70 20 72 30C62 34 54 32 50 34Z", darken(k, 0.15)) + face(52, 60, 1.05, m)],
  cat: [TAN, (k, m) => ears(k, "cat") + e(50, 56, 38, 33, k) + l("M44 26V36M50 24V38M56 26V36", darken(k), 4) + face(50, 58, 1.15, m) + l("M8 56H20M10 68L21 64M92 56H80M90 68L79 64", INK, 2)],
  bunny: ["#FFFFFF", (k, m) => ears(k, "bunny") + e(50, 62, 34, 30, k) + face(50, 62, 1.1, m) + bowAt(74, 38, 0.6, HOT)],
  bear: [BRN, (k, m) => ears(k, "round") + e(50, 56, 38, 34, k) + e(50, 66, 16, 12, lighten(k, 0.6), NS) + face(50, 57, 1.15, m)],
  panda: ["#FFFFFF", (k, m) => c(22, 28, 13, INK) + c(78, 28, 13, INK) + e(50, 56, 38, 34, k) + e(36, 56, 10, 12, S, NS) + e(64, 56, 10, 12, S, NS) + face(50, 57, 1.2, m)],
  fox: [ORG, (k, m) => ears(k, "cat") + p("M12 48Q50 14 88 48Q80 82 50 90Q20 82 12 48Z", k) + p("M12 50Q34 52 50 78Q66 52 88 50Q80 82 50 90Q20 82 12 50Z", C, NS) + face(50, 60, 1.1, m)],
  chick: [Y, (k, m) => l("M50 20Q44 8 52 8M50 20Q58 10 62 14") + e(50, 56, 35, 35, k) + p("M44 66L50 74L56 66Z", ORG) + face(50, 54, 1, m === "joy" ? "joy" : "happy") + e(15, 60, 7, 13, darken(k, 0.1)) + e(85, 60, 7, 13, darken(k, 0.1))],
  penguin: ["#6E8FC9", (k, m) => e(50, 54, 36, 40, k) + p("M50 34C24 18 20 58 28 72Q50 98 72 72C80 58 76 18 50 34Z", C, NS) + p("M44 62L50 70L56 62Z", ORG) + face(50, 52, 1, m === "joy" ? "wink" : "happy") + e(36, 94, 10, 5, ORG) + e(64, 94, 10, 5, ORG)],
  whale: [S, (k, m) => p("M8 56C8 34 30 26 50 30C70 34 74 54 88 44Q84 34 92 28Q98 40 94 54C92 78 66 88 42 86C20 84 8 74 8 56Z", k) + p("M12 66Q40 78 70 80Q50 90 34 85Q16 80 12 66Z", C, NS) + l("M36 28Q30 14 22 16M36 28Q42 12 50 16", S, 5) + face(34, 58, 1, m)],
  octopus: [V, (k, m) => p("M16 48C16 6 84 6 84 48Q86 66 92 76Q84 88 76 74Q72 92 62 80Q56 96 48 82Q40 94 34 78Q24 90 20 74Q10 86 8 76Q16 64 16 48Z", k) + shine(28, 32) + face(50, 48, 1.2, m)],
  ladybird: [RED, (k) => c(50, 30, 18, INK) + e(50, 58, 36, 33, k) + l("M50 26V91") + c(32, 50, 6, INK) + c(68, 50, 6, INK) + c(36, 72, 6, INK) + c(64, 72, 6, INK) + c(43, 22, 4, "#fff", NS) + c(57, 22, 4, "#fff", NS) + l("M40 14Q34 4 28 8M60 14Q66 4 72 8")],
  bee: [Y, (k, m) => e(34, 28, 15, 20, "#E4F5FF", 'transform="rotate(-25 34 28)"') + e(60, 26, 15, 20, "#E4F5FF", 'transform="rotate(20 60 26)"') + e(50, 60, 38, 27, k) + p("M58 34Q66 60 58 86L70 82Q78 60 70 38Z", INK, NS) + face(34, 58, 1, m)],
  // ----- sky and magic -----
  star: [Y, (k, m) => p(starPath(50, 54, 46), k) + face(50, 56, 0.9, m)],
  heart: [HOT, (k) => p(heartPath(50, 50, 40), k) + shine(30, 38, 1.2)],
  bow: [HOT, (k) => p("M44 56L28 88L42 82L48 92L54 60Z", darken(k, 0.1)) + p("M56 56L72 88L58 82L52 92Z", darken(k, 0.1)) + p("M50 46L10 20Q2 46 10 72Z", k) + p("M50 46L90 20Q98 46 90 72Z", k) + r(39, 34, 22, 24, 9, darken(k)) + l("M20 38L34 44M80 38L66 44", darken(k), 3)],
  crown: [Y, (k) => p("M12 78L8 30L30 50L50 18L70 50L92 30L88 78Z", k) + r(12, 70, 76, 14, 6, darken(k, 0.12)) + c(50, 18, 6, HOT) + c(8, 30, 5, T) + c(92, 30, 5, T) + c(50, 60, 6, P)],
  gem: [T, (k) => p("M28 18H72L94 44L50 90L6 44Z", k) + p("M28 18L36 44L50 18L64 44L72 18", lighten(k), 'stroke-width="2"') + p("M36 44H64L50 90Z", lighten(k, 0.25), 'stroke-width="2"') + l("M6 44H94", INK, 2)],
  butterfly: [P, (k) => p("M48 48C30 6 2 20 10 42Q14 54 46 54Z", k) + p("M52 48C70 6 98 20 90 42Q86 54 54 54Z", k) + p("M46 54C20 54 14 78 28 84Q44 86 48 60Z", lighten(k)) + p("M54 54C80 54 86 78 72 84Q56 86 52 60Z", lighten(k)) + c(26, 36, 6, Y, NS) + c(74, 36, 6, Y, NS) + r(46, 32, 8, 46, 4, INK, NS) + l("M48 32Q42 20 36 20M52 32Q58 20 64 20", INK, 2.5)],
  cloud: ["#FFFFFF", (k, m) => p("M24 78C4 78 4 50 24 50C22 26 52 20 60 38C78 30 90 46 82 56C98 60 94 78 78 78Z", k) + face(48, 60, 0.9, m)],
  sparkle: [Y, (k) => p(twinklePath(44, 54, 38), k) + p(twinklePath(80, 24, 17), lighten(k, 0.3)) + p(twinklePath(82, 82, 12), lighten(k, 0.3))],
  rainbow: [B, (k) => [[42, RED], [35, ORG], [28, Y], [21, G], [14, S]].map(([w, col], i) => p(`M${50 - Number(w)} 68A${w} ${w} 0 0 1 ${50 + Number(w)} 68Z`, String(col), i ? NS : "")).join("") + p("M43 68A7 7 0 0 1 57 68Z", k, NS) + p("M2 78C-2 64 12 60 18 64C28 58 36 70 30 78Z", "#fff") + p("M70 78C66 64 78 60 84 64C96 60 102 72 96 78Z", "#fff")],
  moon: [Y, (k) => p("M62 8C24 10 10 46 28 72C44 94 78 92 90 70C62 78 36 46 62 8Z", k) + l("M32 52Q36 56 40 52", INK, 3) + c(24, 62, 3, HOT, NS) + l("M36 66Q42 70 46 66", INK, 3)],
  sun: [Y, (k, m) => p(starPath(50, 50, 47, 34, 12), ORG) + c(50, 50, 31, k) + face(50, 50, 1, m)],
  wand: [Y, (k) => r(20, 48, 10, 50, 5, V, 'transform="rotate(38 25 73)"') + p(starPath(60, 36, 32), k) + p(twinklePath(20, 22, 10), B, NS) + p(twinklePath(86, 78, 10), B, NS)],
  planet: [V, (k) => c(50, 50, 28, k) + p("M24 40Q50 52 76 38L78 46Q50 62 22 50Z", lighten(k, 0.35), NS) + p("M22 58C-10 76 14 84 50 66S110 26 78 38C98 36 82 50 50 62S6 72 22 58Z", Y)],
  rocket: ["#FFFFFF", (k) => p("M36 74L20 92L22 66Z", HOT) + p("M64 74L80 92L78 66Z", HOT) + p("M42 78Q50 104 58 78Z", ORG) + p("M50 4C22 26 26 60 34 78H66C74 60 78 26 50 4Z", k) + p("M50 4C40 12 34 22 32 30H68C66 22 60 12 50 4Z", HOT) + c(50, 46, 10, S)],
  ufo: [T, (k) => p("M26 46C26 10 74 10 74 46Z", "#DDF6FF") + face(50, 36, 0.7) + e(50, 54, 46, 17, k) + c(22, 56, 5, Y) + c(50, 62, 5, Y) + c(78, 56, 5, Y) + p("M34 72L24 96H76L66 72Z", Y, `${NS} opacity="0.5"`)],
  snowflake: [S, (k) => [0, 60, 120].map((a) => group(`rotate(${a} 50 50)`, l("M50 6V94M50 24L38 12M50 24L62 12M50 76L38 88M50 76L62 88", INK, 11) + l("M50 6V94M50 24L38 12M50 24L62 12M50 76L38 88M50 76L62 88", k, 6))).join("")],
  raindrop: [S, (k, m) => p("M50 6C62 28 82 46 82 64A32 30 0 0 1 18 64C18 46 38 28 50 6Z", k) + shine(32, 60) + face(50, 66, 0.95, m)],
  kite: [HOT, (k) => l("M50 72Q34 84 48 92T40 100") + p("M50 4L84 38L50 76L16 38Z", k) + p("M50 4L84 38H50Z", Y, NS) + p("M16 38L50 76V38Z", T, NS) + l("M50 4V76M16 38H84") + p("M50 4L84 38L50 76L16 38Z", "none")],
  balloon: [HOT, (k) => l("M50 74Q42 86 52 98") + p("M50 6C22 6 16 34 28 54Q38 68 50 72Q62 68 72 54C84 34 78 6 50 6Z", k) + p("M43 78L50 70L57 78Z", darken(k)) + shine(34, 28, 1.3)],
  lantern: [RED, (k) => r(38, 8, 24, 9, 3, Y) + e(50, 46, 34, 31, k) + l("M50 15V77M34 19Q24 46 34 73M66 19Q76 46 66 73", darken(k), 3) + r(38, 74, 24, 8, 3, Y) + l("M50 82V98M43 82V94M57 82V94", Y, 4)],
  key: [Y, (k) => r(44, 44, 12, 50, 4, k) + r(54, 66, 18, 9, 3, k) + r(54, 82, 14, 9, 3, k) + p(heartPath(50, 28, 25), k) + p(heartPath(50, 27, 10), B)],
  // ----- garden -----
  flower: [B, (k, m) => [0, 72, 144, 216, 288].map((a) => e(50, 22, 17, 20, k, `transform="rotate(${a} 50 50)"`)).join("") + c(50, 50, 19, Y) + face(50, 49, 0.62, m)],
  tulip: [HOT, (k) => l("M50 54V96", LEAF, 7) + p("M50 92Q20 88 20 60Q44 64 50 92Z", LEAF) + p("M24 18Q36 24 38 30Q44 14 50 8Q56 14 62 30Q64 24 76 18Q86 58 50 60Q14 58 24 18Z", k)],
  mushroom: [RED, (k, m) => p("M34 50H66Q64 72 70 90H30Q36 72 34 50Z", C) + p("M6 54C6 -4 94 -4 94 54Q50 66 6 54Z", k) + c(30, 34, 8, "#fff", NS) + c(58, 22, 9, "#fff", NS) + c(76, 42, 7, "#fff", NS) + face(50, 72, 0.7, m)],
  cactus: [G, (k, m) => p("M34 74V30C34 2 66 2 66 30V74Z", k) + p("M34 56H24Q12 56 12 42Q12 34 19 34T26 44H34Z", k) + p("M66 50H76Q88 50 88 36Q88 28 81 28T74 38H66Z", k) + p("M26 72H74L68 96H32Z", ORG) + p(starPath(50, 10, 11), HOT) + face(50, 44, 0.85, m)],
  leaf: [LEAF, (k) => p("M14 88C4 30 46 8 90 10C94 58 66 96 14 88Z", k) + l("M10 94Q40 62 74 28M40 64V44M52 52L72 54", darken(k), 3)],
  strawberry: [RED, (k, m) => p("M50 94C20 78 8 46 20 32Q50 18 80 32C92 46 80 78 50 94Z", k) + p("M50 34L28 36L34 24L22 16L42 18L50 6L58 18L78 16L66 24L72 36Z", LEAF) + [[30, 48], [70, 48], [38, 78], [62, 78]].map(([x, y]) => e(x, y, 2, 3.4, Y, NS)).join("") + face(50, 58, 0.95, m)],
  cherry: [RED, (k) => l("M30 62Q36 24 62 12Q66 40 72 58", LEAF, 4) + p("M62 12Q82 2 94 20Q76 28 62 12Z", LEAF) + c(28, 72, 20, k) + c(72, 70, 20, k) + shine(21, 65, 0.7) + shine(65, 63, 0.7)],
  // ----- sweet shop -----
  cupcake: [B, (k, m) => p("M20 54H80L70 94H30Z", T) + l("M36 58L40 92M50 58V92M64 58L60 92", darken(T), 3) + p("M14 56C4 40 22 34 26 34C24 18 44 12 50 14C60 8 78 20 74 34C82 34 96 42 86 56Q50 66 14 56Z", k) + c(50, 11, 8, RED) + face(50, 44, 0.85, m)],
  icecream: [B, (k, m) => p("M24 48L50 98L76 48Z", TAN) + l("M36 52L60 78M64 52L40 78", BRN, 2.5) + p("M16 46C10 12 34 6 50 6S90 12 84 46Q78 58 68 48Q58 60 50 50Q40 60 32 48Q22 58 16 46Z", k) + face(50, 32, 1, m)],
  donut: [B, (k) => c(50, 50, 44, TAN) + p("M50 10C80 8 92 34 88 54Q82 66 80 78Q66 72 56 88Q44 80 30 84Q26 70 12 62C6 34 26 10 50 10Z", k) + c(50, 50, 15, "#fff") + [[28, 34, T], [50, 22, Y], [72, 34, P], [74, 58, Y], [30, 62, P], [52, 76, T]].map(([x, y, q], i) => r(Number(x) - 5, Number(y) - 2, 11, 5, 2.5, String(q), `${NS} transform="rotate(${i * 50} ${x} ${y})"`)).join("")],
  macaron: [V, (k, m) => p("M10 44C10 10 90 10 90 44Z", k) + r(8, 42, 84, 9, 4, darken(k, 0.1)) + r(12, 50, 76, 12, 5, C) + r(8, 60, 84, 9, 4, darken(k, 0.1)) + p("M10 68C10 90 90 90 90 68Z", k) + face(50, 32, 0.8, m)],
  cookie: [TAN, (k, m) => c(50, 50, 43, k) + [[26, 28], [72, 26], [80, 60], [24, 70], [56, 82]].map(([x, y]) => c(x, y, 6, "#8B5E45", NS)).join("") + face(50, 50, 1.1, m)],
  boba: [TAN, (k, m) => r(54, -2, 9, 42, 3, HOT, 'transform="rotate(12 58 20)"') + p("M20 28H80L70 96H30Z", k) + r(14, 20, 72, 12, 6, "#fff") + [[36, 88], [48, 90], [60, 88], [42, 78], [56, 78], [67, 78], [32, 77]].map(([x, y]) => c(x, y, 5, INK, NS)).join("") + face(50, 54, 0.95, m)],
  milk: ["#FFFFFF", (k, m) => p("M24 34L36 10H72L80 34Z", S) + r(24, 34, 56, 60, 5, k) + r(24, 80, 56, 14, 4, S, NS) + r(24, 34, 56, 60, 5, "none") + face(52, 56, 1, m)],
  toast: [TAN, (k, m) => p("M18 90V48C0 40 6 12 32 12H68C94 12 100 40 82 48V90Z", BRN) + p("M26 82V44C12 36 16 20 34 20H66C84 20 88 36 74 44V82Z", k, NS) + p("M36 24H62L58 38L44 40Z", Y) + face(50, 60, 1, m)],
  teacup: [A, (k, m) => p("M78 40H88C102 42 96 70 74 68", "none", 'stroke-width="9"') + p("M78 40H88C102 42 96 70 74 68", "none", `stroke="${k}" stroke-width="4"`) + e(48, 88, 42, 7, lighten(k)) + p("M14 34H82C82 72 68 86 48 86S14 72 14 34Z", k) + e(48, 34, 34, 7, BRN) + l("M36 22Q30 14 38 6M56 22Q50 14 58 6", "#fff", 4) + face(47, 58, 0.95, m)],
  butter: ["#FFE68A", (k, m) => p("M6 78H94L88 90H12Z", S) + p("M12 46L28 30H92L88 46V78H12Z", k) + p("M12 46H76L92 30M76 46V78", "none") + p("M76 46L92 30L88 78H76Z", darken(k, 0.1)) + face(44, 60, 1, m)],
  lollipop: [HOT, (k) => r(46, 56, 8, 42, 4, "#fff") + c(50, 36, 33, k) + l("M50 36Q58 28 62 38Q60 54 44 52Q28 46 34 28Q46 10 66 18", "#fff", 5) + c(50, 36, 33, "none")],
  candy: [T, (k) => p("M30 50L6 30Q12 50 6 70Z", lighten(k)) + p("M70 50L94 30Q88 50 94 70Z", lighten(k)) + c(50, 50, 25, k) + p("M38 28Q52 50 38 72L50 75Q64 50 50 25Z", "#fff", NS) + c(50, 50, 25, "none")],
  cake: [B, (k) => r(12, 50, 76, 40, 8, TAN) + p("M12 58C12 40 20 40 50 40S88 40 88 58Q82 70 74 60Q66 72 58 60Q50 72 42 60Q34 72 26 60Q18 70 12 58Z", k) + r(46, 18, 8, 24, 3, S) + p("M50 4Q58 14 50 19Q42 14 50 4Z", ORG) + c(28, 42, 6, RED) + c(72, 42, 6, RED)],
  pancakes: [TAN, (k) => e(50, 82, 44, 11, "#fff") + e(50, 74, 36, 10, k) + e(50, 62, 36, 10, k) + e(50, 50, 36, 10, k) + p("M24 48Q50 34 76 48Q74 66 66 56Q56 60 50 74Q42 54 32 60Z", BRN, NS) + r(40, 34, 20, 13, 3, Y)],
  sushi: ["#FFFFFF", (k, m) => p("M12 58C12 44 88 44 88 58V76C88 92 12 92 12 76Z", k) + p("M8 52C10 22 90 22 92 52Q50 64 8 52Z", "#FF9D7A") + l("M28 32L22 50M46 28L42 54M64 28L62 54M80 34L80 50", "#FFD3C0", 4) + face(50, 72, 0.8, m)],
  popcorn: [RED, (k) => [[30, 28], [50, 20], [70, 28], [40, 38], [60, 38], [24, 40], [76, 40]].map(([x, y]) => c(x, y, 12, "#FFF3C4")).join("") + p("M18 44H82L72 96H28Z", "#fff") + p("M18 44H31L38 96H28ZM43 44H57L55 96H45ZM69 44H82L72 96H62Z", k, NS) + p("M18 44H82L72 96H28Z", "none")],
  // ----- salon -----
  polish: [HOT, (k) => r(37, 4, 26, 42, 8, INK) + r(42, 8, 5, 32, 2, "#fff", `${NS} opacity="0.4"`) + p("M34 46H66Q84 52 84 70V84Q84 94 72 94H28Q16 94 16 84V70Q16 52 34 46Z", k) + shine(30, 70, 1.2)],
  nailfile: [T, (k) => group("rotate(35 50 50)", r(38, 2, 24, 96, 12, k) + r(43, 9, 14, 56, 7, C, NS) + [18, 30, 42, 54].map((y) => c(50, y, 1.8, INK, NS)).join("") + r(38, 2, 24, 96, 12, "none"))],
  lipstick: [RED, (k) => p("M38 44V22L62 8V44Z", k) + r(34, 40, 32, 18, 3, Y) + r(30, 56, 40, 40, 6, P) + r(36, 60, 6, 30, 3, "#fff", `${NS} opacity="0.4"`)],
  makeupbrush: [B, (k) => group("rotate(35 50 50)", p("M34 34C28 6 44 0 50 0S72 6 66 34Z", k) + r(38, 32, 24, 18, 3, Y) + p("M42 50H58L54 98H46Z", P))],
  comb: [P, (k) => p("M8 28Q50 14 92 28V44H86V80H78V44H71V80H63V44H56V80H48V44H41V80H33V44H26V80H18V44H8Z", k)],
  hairbrush: [HOT, (k) => group("rotate(35 50 50)", r(43, 52, 14, 46, 7, k) + e(50, 32, 23, 31, k) + e(50, 32, 15, 22, C) + [[44, 24], [56, 24], [44, 34], [56, 34], [50, 44], [50, 16]].map(([x, y]) => c(x, y, 2.2, INK, NS)).join(""))],
  mirror: [V, (k) => r(43, 60, 14, 38, 7, k) + c(50, 36, 33, k) + c(50, 36, 24, "#DDF6FF") + l("M38 40L52 24M46 46L62 30", "#fff", 4)],
  perfume: [V, (k) => r(40, 20, 20, 14, 3, Y) + c(50, 14, 9, HOT) + p("M28 34H72Q90 40 86 66Q84 92 50 92T14 66Q10 40 28 34Z", k) + p(heartPath(50, 62, 13), "#fff") + l("M66 12Q82 6 92 14M66 18Q80 18 88 26", S, 3)],
  hairdryer: [T, (k) => p("M44 50H64L58 94H42Z", darken(k)) + p("M34 14H62C98 14 98 62 62 62H34L8 54V22Z", k) + c(64, 38, 12, C) + p("M14 24L4 20V56L14 52Z", INK)],
  scissors: [HOT, (k) => p("M46 52L74 6Q82 12 78 20L56 58Z", GREY) + p("M54 52L26 6Q18 12 22 20L44 58Z", GREY) + c(30, 76, 16, k) + c(70, 76, 16, k) + c(30, 76, 7, "#fff") + c(70, 76, 7, "#fff") + c(50, 52, 4, Y)],
  // ----- fashion -----
  dress: [P, (k) => p("M34 8L40 20Q50 28 60 20L66 8L74 14L66 44L92 88Q50 104 8 88L34 44L26 14Z", k) + r(33, 40, 34, 9, 4, Y) + p(starPath(34, 74, 6), "#fff", NS) + p(starPath(64, 78, 6), "#fff", NS) + p(starPath(50, 62, 5), "#fff", NS)],
  tshirt: [S, (k) => p("M34 12Q50 26 66 12L96 32L84 50L74 44V92H26V44L16 50L4 32Z", k) + p(heartPath(50, 56, 13), HOT)],
  shoe: [HOT, (k) => p("M8 26Q22 34 34 28Q58 58 90 64Q100 78 86 82H52Q32 80 24 62L20 90H12Z", k) + p(heartPath(74, 66, 7), Y)],
  handbag: [B, (k) => p("M30 42C30 4 70 4 70 42", "none", 'stroke-width="11"') + p("M30 42C30 4 70 4 70 42", "none", `stroke="${Y}" stroke-width="5"`) + p("M14 38H86L94 88Q50 98 6 88Z", k) + p("M14 38H86L82 58Q50 70 18 58Z", darken(k, 0.12)) + c(50, 62, 7, Y)],
  hat: [Y, (k) => e(50, 70, 46, 16, k) + p("M24 66C22 10 78 10 76 66Q50 76 24 66Z", k) + p("M24 54Q50 64 76 54L76 66Q50 76 24 66Z", HOT)],
  sunglasses: [P, (k) => l("M6 40L2 34M94 40L98 34M44 46Q50 40 56 46", INK, 5) + p(heartPath(26, 52, 24), k) + p(heartPath(74, 52, 24), k) + l("M16 48L24 40M64 48L72 40", "#fff", 4)],
  ring: [T, (k) => c(50, 64, 29, Y) + c(50, 64, 19, "#fff") + p("M34 14H66L78 28L50 50L22 28Z", k) + l("M22 28H78", INK, 2)],
  necklace: [P, (k) => l("M10 8Q14 64 50 66Q86 64 90 8", INK, 8) + l("M10 8Q14 64 50 66Q86 64 90 8", Y, 4) + p(heartPath(50, 78, 19), k)],
  umbrella: [T, (k) => l("M50 48V84Q50 96 38 94Q32 92 34 84", INK, 8) + l("M50 48V84Q50 96 38 94Q32 92 34 84", HOT, 4) + p("M4 52C6 0 94 0 96 52Q86 42 74 52Q62 42 50 52Q38 42 26 52Q14 42 4 52Z", k) + p("M26 52Q30 20 50 13Q70 20 74 52Q62 42 50 52Q38 42 26 52Z", lighten(k), 'stroke-width="2"')],
  sock: [V, (k) => p("M34 8H68V50Q72 60 84 68Q94 84 78 92Q58 96 40 78Q32 68 34 50Z", k) + r(31, 6, 40, 14, 5, C) + p("M84 68Q94 84 78 92Q66 92 66 80Q70 68 84 68Z", HOT) + p(heartPath(50, 42, 7), HOT, NS)],
  // ----- fun -----
  ticket: [Y, (k) => group("rotate(-14 50 50)", p("M6 28H94V42Q84 50 94 58V72H6V58Q16 50 6 42Z", k) + l("M68 32V68", INK, 2.5, 'stroke-dasharray="5 5"') + p(starPath(38, 51, 16), HOT))],
  clapper: [T, (k) => r(10, 40, 80, 52, 6, INK) + p(starPath(50, 67, 17), k, NS) + group("rotate(-10 12 36)", r(10, 22, 80, 16, 4, "#fff") + p("M20 22H34L26 38H12ZM48 22H62L54 38H40ZM76 22H88L82 38H68Z", INK, NS))],
  camera: [B, (k) => r(8, 28, 84, 58, 12, k) + r(32, 16, 34, 16, 6, darken(k)) + c(50, 57, 21, "#fff") + c(50, 57, 13, S) + shine(45, 52, 0.5) + c(80, 40, 4, Y)],
  gift: [V, (k) => r(14, 42, 72, 50, 5, k) + r(8, 30, 84, 17, 5, lighten(k, 0.25)) + r(43, 30, 14, 62, 1, HOT) + bowAt(50, 24, 0.9, HOT)],
  headphones: [HOT, (k) => p("M18 62C10 -2 90 -2 82 62", "none", 'stroke-width="13"') + p("M18 62C10 -2 90 -2 82 62", "none", `stroke="${k}" stroke-width="7"`) + r(8, 52, 22, 36, 10, P) + r(70, 52, 22, 36, 10, P)],
  music: [P, (k) => p("M36 18L84 8V68A15 12 0 1 1 74 57V30L46 36V80A15 12 0 1 1 36 69Z", k)],
  book: [T, (k) => p("M50 24Q30 10 6 18V82Q30 74 50 88Q70 74 94 82V18Q70 10 50 24Z", k) + p("M50 30Q32 18 14 24V74Q32 68 50 80Z", C) + p("M50 30Q68 18 86 24V74Q68 68 50 80Z", C) + p(heartPath(68, 48, 9), HOT, NS) + l("M22 38Q32 36 42 42M22 50Q32 48 42 54", GREY, 3)],
  pencil: [Y, (k) => group("rotate(40 50 50)", r(38, 10, 24, 60, 2, k) + r(38, 2, 24, 14, 5, HOT) + p("M38 70H62L50 98Z", C) + p("M45 86H55L50 98Z", INK))],
  teddy: [BRN, (k, m) => e(50, 78, 27, 20, k) + e(50, 80, 15, 12, lighten(k, 0.55), NS) + c(28, 22, 10, k) + c(72, 22, 10, k) + e(50, 38, 29, 26, k) + face(50, 38, 0.9, m) + bowAt(50, 64, 0.55, HOT)],
  // ----- sea -----
  shell: [B, (k) => p("M50 88L38 92L34 82C2 66 8 34 24 34C26 14 44 12 50 18C56 12 74 14 76 34C92 34 98 66 66 82L62 92Z", k) + l("M50 86V22M46 86L26 38M54 86L74 38M40 84L14 54M60 84L86 54", darken(k), 3)],
  starfish: [ORG, (k, m) => p("M50 6Q58 6 62 32Q92 30 94 40Q94 48 72 58Q84 86 76 92Q68 96 50 74Q32 96 24 92Q16 86 28 58Q6 48 6 40Q8 30 38 32Q42 6 50 6Z", k) + face(50, 50, 0.85, m)],
  fish: [T, (k, m) => p("M66 50L94 26Q88 50 94 74Z", darken(k)) + p("M40 22Q52 6 62 28Z", darken(k)) + e(42, 50, 36, 28, k) + l("M58 34Q50 50 58 66", darken(k), 3) + face(30, 48, 0.85, m)],
  pearl: [V, (k) => p("M50 52L8 36Q4 14 22 14Q30 2 42 10Q50 2 58 10Q70 2 78 14Q96 14 92 36Z", lighten(k, 0.25)) + l("M34 44L24 18M50 46V14M66 44L76 18", darken(k), 3) + p("M8 58Q50 44 92 58Q92 90 50 92Q8 90 8 58Z", k) + l("M22 76Q50 90 78 76", darken(k), 3) + c(50, 52, 13, "#FFFFFF") + shine(46, 48, 0.5)],
} satisfies Record<string, [string, Draw]>;

export type IconName = keyof typeof DEFS;
export const ICON_NAMES = Object.keys(DEFS) as IconName[];

const DRAWN = new Map<string, string>();
/** SVG markup for an icon in a 0 0 100 100 box. */
export function icon(name: IconName, options: IconOptions = {}): string {
  const [colour, draw] = DEFS[name] as [string, Draw];
  const key = `${name}|${options.colour ?? colour}|${options.mood ?? "happy"}`;
  let drawn = DRAWN.get(key);
  if (!drawn) {
    drawn = `<g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${soften(draw(options.colour ?? colour, options.mood ?? "happy"))}</g>`;
    DRAWN.set(key, drawn);
  }
  return drawn;
}

export const svgDoc = (body: string, viewBox = "0 0 100 100", size = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" ${size}>${body}</svg>`;
export const svgDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
