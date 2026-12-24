import { icon } from "../../../shared/art/icons";
import { circle, edge, group, heartPath } from "../../../shared/art/svg";

export const HAIR_ZONES = ["base", "bangs", "streaks", "tips", "underlayer"] as const;
export type HairZone = (typeof HAIR_ZONES)[number];

/** A lock of hair drawn to match the painting. */
export interface Tress {
  d: string;
  /** Fine lines that follow the hair. */
  strands?: string;
  shine?: string;
  /** Where the tips colour fades in, from y to y. */
  tips?: [from: number, to: number];
}
/**
 * Every style keeps the painted fringe and crown. `cut` says how much of the painted
 * length stays; the rest is drawn. The picture box is 0 0 500 528.
 */
export interface Hairstyle {
  id: string;
  label: string;
  cut: "long" | "bob" | "short" | "pixie";
  back: Tress[];
  /** In front of the clothes, tucked under the crown. */
  front: Tress[];
  /** On top of everything. */
  over?: Tress[];
  /** Hair ties and flowers. */
  extras: string;
  /** Extras that sit behind the head. */
  extrasBack?: string;
}

/** Lower edges of the painted hair, ending in soft points. */
export const CUTS: Record<Exclude<Hairstyle["cut"], "long">, { clip: string; ends: string }> = (() => {
  const make = (right: string, across: string, left: string) => ({ clip: `M-5 -5H505V200${right}${across}${left}L-5 200Z`, ends: `M505 200${right}M0 0${across.replace("L", "M")}${left}` });
  return {
    bob: make("L446 250C450 300 462 330 474 352C452 354 440 346 432 338C434 364 426 382 408 396C410 376 404 362 398 354C392 376 376 392 352 398C364 376 360 350 356 330", "L352 250L134 256", "C128 300 134 340 146 372C124 370 112 356 106 342C104 366 92 382 72 392C76 372 72 356 68 344C56 356 38 360 18 356C38 336 42 300 40 252"),
    short: make("L444 240C446 270 452 290 460 306C442 308 432 300 426 292C426 316 418 332 402 344C404 324 398 312 392 304C388 322 376 336 358 342C364 322 360 300 356 284", "L352 240L134 250", "C128 276 130 300 138 322C120 318 110 306 104 294C102 314 92 328 76 336C78 318 74 306 70 296C58 306 44 308 28 304C42 288 44 264 42 240"),
    pixie: make("L436 190C444 214 448 232 454 246C436 246 426 238 420 230C420 252 412 268 398 278C400 258 394 246 388 240C384 256 372 268 358 272C360 256 358 240 354 226", "L350 220L138 236", "C132 250 130 264 132 280C116 274 108 262 104 250C98 264 88 272 72 276C76 260 74 248 72 238C60 246 46 246 34 240C46 226 50 210 50 190"),
  };
})();

const flip = (d: string) => d.replace(/([MLCQS])([^MLCQSZVH]*)/g, (_, c: string, n: string) => c + n.trim().split(/[\s,]+/).map(Number).map((v, i) => (i % 2 ? v : 490 - v)).join(" "));
const pair = (t: Tress): Tress[] => [t, { ...t, d: flip(t.d), strands: t.strands && flip(t.strands), shine: t.shine && flip(t.shine) }];
const ring = (x: number, y: number, r: number) => `M${x - r} ${y}C${x - r} ${y - r * 1.32} ${x + r} ${y - r * 1.32} ${x + r} ${y}C${x + r} ${y + r * 1.32} ${x - r} ${y + r * 1.32} ${x - r} ${y}Z`;
const bun = (x: number, y: number, r: number): Tress => {
  const p = (a: number, b: number) => `${(x + r * a).toFixed(1)} ${(y + r * b).toFixed(1)}`;
  return { d: ring(x, y, r), strands: `M${p(-0.75, 0.45)}C${p(-0.95, -0.7)} ${p(0.55, -1.05)} ${p(0.72, -0.1)}M${p(0.7, 0.5)}C${p(0.2, 0.95)} ${p(-0.75, 0.6)} ${p(-0.5, -0.1)}M${p(0.4, 0.2)}C${p(0.3, -0.5)} ${p(-0.4, -0.4)} ${p(-0.25, 0.12)}M${p(-0.9, 0.05)}C${p(-0.7, -0.7)} ${p(0, -0.95)} ${p(0.5, -0.72)}`, shine: `M${p(-0.62, -0.3)}Q${p(-0.4, -0.7)} ${p(0.02, -0.76)}`, tips: [y + r * 0.35, y + r * 1.25] };
};
const plait = (points: [x: number, y: number, r: number, turn: number][], tips?: [number, number]): Tress[] =>
  points.map(([x, y, r, turn]) => {
    const a = (turn * Math.PI) / 180;
    const p = (u: number, v: number) => `${(x + r * (u * Math.cos(a) - v * Math.sin(a))).toFixed(1)} ${(y + r * (u * Math.sin(a) + v * Math.cos(a))).toFixed(1)}`;
    return { d: `M${p(0, 1)}C${p(-1.35, 0.55)} ${p(-1.3, -0.7)} ${p(-0.45, -0.85)}C${p(-0.2, -0.6)} ${p(0.2, -0.6)} ${p(0.45, -0.85)}C${p(1.3, -0.7)} ${p(1.35, 0.55)} ${p(0, 1)}Z`, strands: `M${p(0, 0.95)}C${p(0.05, 0.3)} ${p(-0.1, -0.2)} ${p(-0.3, -0.7)}M${p(-0.12, 0.8)}C${p(-0.75, 0.3)} ${p(-0.8, -0.2)} ${p(-0.6, -0.6)}M${p(0.12, 0.8)}C${p(0.75, 0.3)} ${p(0.8, -0.2)} ${p(0.6, -0.6)}`, shine: `M${p(-0.72, 0.05)}Q${p(-0.7, -0.35)} ${p(-0.5, -0.55)}`, tips };
  });
const tie = (x: number, y: number, colour: string, size = 0.4, turn = 0) => group(`translate(${x} ${y}) rotate(${turn}) scale(${size}) translate(-50 -50)`, icon("bow", { colour }));
const band = (x: number, y: number, r: number, turn: number, colour: string) => group(`translate(${x} ${y}) rotate(${turn})`, `<rect x="${-r}" y="-7" width="${2 * r}" height="14" rx="7" fill="${colour}" stroke="${edge(colour)}" stroke-width="2"/><path d="M${-r + 6} -2H${r - 10}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`);
const blossom = (x: number, y: number, colour: string, s = 1) => [0, 72, 144, 216, 288].map((a) => circle(x + 7.5 * s * Math.cos((a * Math.PI) / 180), y + 7.5 * s * Math.sin((a * Math.PI) / 180), 6 * s, colour, `stroke="${edge(colour)}" stroke-width="1.4"`)).join("") + circle(x, y, 4.5 * s, "#FFD66B", 'stroke="#C99632" stroke-width="1.2"');

/** A soft, bumpy outline through the edge of each curl. */
const CURLS = [[62, 118, 52], [30, 186, 50], [22, 262, 50], [44, 334, 50], [92, 386, 46], [110, 56, 52], [176, 14, 52], [250, -4, 54], [324, 14, 52], [390, 56, 52], [438, 118, 52], [466, 186, 50], [474, 262, 50], [452, 334, 50], [404, 386, 46]];
const INNER = [[70, 230], [78, 300], [420, 230], [414, 300], [120, 110], [376, 110]];
const cloud = (curls: number[][]) => {
  const around = [...curls].sort((a, b) => Math.atan2(a[1] - 190, a[0] - 248) - Math.atan2(b[1] - 190, b[0] - 248));
  // Start just past the gap at the neck, so the outline closes behind the shoulders.
  const gap = around.findIndex(([x, y]) => y > 380 && x < 248);
  const ring = [...around.slice(gap), ...around.slice(0, gap)];
  const joint = (i: number) => {
    const [a, b] = [ring[i], ring[i + 1]];
    const [mx, my] = [(a[0] + b[0]) / 2 - 248, (a[1] + b[1]) / 2 - 190];
    const k = 1 + 24 / Math.hypot(mx, my);
    return `${(248 + mx * k).toFixed(1)} ${(190 + my * k).toFixed(1)}`;
  };
  return `M160 420L${ring[0][0]} ${ring[0][1] + 44}${ring.map(([, , r], i) => (i < ring.length - 1 ? `A${r} ${r} 0 0 1 ${joint(i)}` : `A${r} ${r} 0 0 1 ${ring[i][0]} ${ring[i][1] + 44}`)).join("")}L340 420Z`;
};
const curl = (x: number, y: number, r: number) => `M${x - r} ${y + r * 0.4}C${x - r * 1.1} ${y - r} ${x + r} ${y - r * 1.1} ${x + r * 0.8} ${y + r * 0.1}C${x + r * 0.6} ${y + r * 0.8} ${x - r * 0.4} ${y + r * 0.7} ${x - r * 0.35} ${y + r * 0.05}C${x - r * 0.3} ${y - r * 0.4} ${x + r * 0.3} ${y - r * 0.35} ${x + r * 0.25} ${y + r * 0.1}`;

const WAVY_BACK: Tress = {
  d: "M240 20C80 20 34 130 44 230C50 300 14 330 22 392C28 430 6 458 24 496C36 528 80 534 108 516L380 516C410 534 454 528 466 496C484 458 462 430 468 392C476 330 440 300 446 230C456 130 400 20 240 20Z",
  strands: "M56 250C70 320 34 360 46 420S30 480 50 510M84 280C96 350 62 400 76 460T72 516M434 250C420 320 456 360 444 420S460 480 440 510M406 280C394 350 428 400 414 460T418 516",
  tips: [330, 440],
};
/** A round, fluffy puff with a curly edge. */
const puff = (x: number, y: number, r: number): Tress => {
  const n = 10;
  const at = (i: number, k = 1) => [x + r * k * Math.cos((i * 2 * Math.PI) / n), y + r * k * Math.sin((i * 2 * Math.PI) / n)];
  const p = (i: number) => at(i).map((v) => v.toFixed(1)).join(" ");
  return { d: `M${p(0)}${Array.from({ length: n }, (_, i) => `A${(r * 0.36).toFixed(1)} ${(r * 0.36).toFixed(1)} 0 0 1 ${p(i + 1)}`).join("")}Z`, strands: [0.5, 2.5, 4.5, 6.5, 8.5].map((i) => { const [cx, cy] = at(i, 0.62); return curl(cx, cy, r * 0.27); }).join("") + curl(x, y, r * 0.25), shine: `M${(x - r * 0.8).toFixed(1)} ${(y - r * 0.4).toFixed(1)}Q${(x - r * 0.62).toFixed(1)} ${(y - r * 0.78).toFixed(1)} ${(x - r * 0.24).toFixed(1)} ${(y - r * 0.9).toFixed(1)}`, tips: [y, y + r] };
};
/** One springy ringlet: a ribbon of hair that winds down to a point. */
const ringlet = (x: number, top: number, bottom: number, r: number): Tress => {
  const turns = Math.round((bottom - top) / (r * 1.5));
  const step = (bottom - top) / turns;
  const f = (n: number) => n.toFixed(1);
  const half = (i: number) => r * (1 - (i / turns) * 0.45);
  let [right, left, strands, shine] = ["", "", "", ""];
  for (let i = 0; i < turns; i++) {
    const [y, w] = [top + i * step, half(i)];
    right += `Q${f(x + w * 1.5)} ${f(y + step * 0.5)} ${f(x + half(i + 1) * 0.62)} ${f(y + step)}`;
    left = `Q${f(x - w * 1.5)} ${f(y + step * 0.35)} ${f(x - w * 0.62)} ${f(y)}${left}`;
    strands += `M${f(x - w * 0.95)} ${f(y + step * 0.75)}Q${f(x + w * 0.1)} ${f(y + step * 1.2)} ${f(x + w * 0.62)} ${f(y + step)}M${f(x - w * 0.6)} ${f(y + step * 0.45)}Q${f(x)} ${f(y + step * 0.85)} ${f(x + w * 0.9)} ${f(y + step * 0.62)}`;
    if (i < turns - 1) shine += `M${f(x - w * 0.62)} ${f(y + step * 0.3)}Q${f(x - w * 0.1)} ${f(y + step * 0.58)} ${f(x + w * 0.4)} ${f(y + step * 0.42)}`;
  }
  return { d: `M${f(x - r * 0.62)} ${top}L${f(x + r * 0.62)} ${top}${right}Q${f(x + 4)} ${f(bottom + r * 0.8)} ${f(x - r * 0.5)} ${f(bottom + r)}Q${f(x - r * 0.2)} ${f(bottom + r * 0.4)} ${f(x - half(turns) * 0.62)} ${bottom}${left}Z`, strands, shine, tips: [top + (bottom - top) * 0.45, bottom] };
};
const heartBun = (x: number, y: number, r: number): Tress => ({ d: heartPath(x, y, r), strands: `M${x - r * 0.75} ${y - r * 0.2}Q${x - r * 0.45} ${y + r * 0.35} ${x} ${y + r * 0.7}M${x + r * 0.75} ${y - r * 0.2}Q${x + r * 0.45} ${y + r * 0.35} ${x} ${y + r * 0.7}M${x} ${y - r * 0.35}V${y + r * 0.3}`, shine: `M${x - r * 0.78} ${y - r * 0.28}Q${x - r * 0.72} ${y - r * 0.6} ${x - r * 0.42} ${y - r * 0.62}`, tips: [y, y + r] });
const BUBBLES: [x: number, y: number, r: number][] = [[52, 206, 38], [34, 276, 38], [28, 346, 37], [36, 412, 33], [50, 468, 27]];

const STYLES: Hairstyle[] = [
  { id: "long-waves", label: "Long waves", cut: "long", back: [], front: [], extras: "" },
  { id: "space-buns", label: "Space buns", cut: "short", back: [bun(96, 44, 56), bun(394, 40, 56)], front: [], extras: tie(128, 84, "#F28BB8", 0.4, -30) + tie(362, 78, "#F28BB8", 0.4, 30) },
  {
    id: "twin-tails", label: "Twin tails", cut: "short", front: [], extras: tie(62, 176, "#F28BB8", 0.46, -20) + tie(432, 170, "#F28BB8", 0.46, 20),
    back: pair({ d: "M96 128C40 116 -8 172 2 250C8 312 -20 352 0 412C10 452 -8 484 14 520C34 508 40 490 42 476C50 506 70 520 92 522C86 500 92 482 98 468C108 480 122 484 136 480C112 440 118 392 112 340C108 270 128 200 96 128Z", strands: "M88 150C40 190 34 250 40 312S20 420 34 500M100 180C62 230 66 300 68 360S62 450 82 512M60 150C16 190 14 250 20 300", shine: "M30 190Q14 222 20 262", tips: [350, 450] }),
  },
  { id: "layered-bob", label: "Bob", cut: "bob", back: [], front: [], extras: "" },
  {
    id: "braided-crown", label: "Braided crown", cut: "long", back: [], front: [], extras: blossom(96, 96, "#FFFFFF", 1.1) + blossom(164, 42, "#FFC4DC", 1.2) + blossom(248, 24, "#FFFFFF", 1.2) + blossom(334, 42, "#FFC4DC", 1.2) + blossom(400, 96, "#FFFFFF", 1.1),
    over: plait([[82, 124, 25, 28], [108, 86, 26, 42], [142, 56, 26, 58], [184, 36, 26, 74], [228, 27, 26, 86], [274, 27, 26, 96], [318, 38, 26, 110], [358, 60, 26, 124], [390, 90, 26, 140], [412, 128, 25, 154]]),
  },
  {
    id: "high-ponytail", label: "High ponytail", cut: "short", front: [], extras: "", extrasBack: band(322, 34, 26, 38, "#F28BB8"),
    back: [{ d: "M300 40C320 -10 420 -14 468 60C512 130 470 200 488 280C500 340 474 396 492 452C470 446 458 432 452 416C448 452 424 474 394 480C408 440 396 400 404 350C416 280 408 210 392 150C376 92 340 66 300 40Z", strands: "M330 34C420 30 452 100 446 190S462 330 456 410M360 46C424 80 430 160 424 240S440 360 422 460M400 20C470 60 480 130 470 200", shine: "M376 16Q432 22 460 74", tips: [290, 400] }],
  },
  {
    id: "side-swept", label: "Side swept", cut: "short", back: [], extras: tie(98, 366, "#8FE3DC", 0.4, -10),
    front: [{ d: "M60 262C30 300 40 344 66 372C40 402 36 450 60 484C70 502 66 516 58 527C90 524 106 512 114 498C122 512 136 520 152 520C142 490 158 462 152 424C148 396 132 380 118 366C142 340 146 300 128 262Z", strands: "M76 280C60 320 76 350 92 372C70 410 74 460 88 510M104 276C108 320 104 344 98 366C122 400 124 440 122 500M90 300C84 330 90 350 96 362", shine: "M62 410Q56 440 66 466", tips: [390, 480] }],
  },
  { id: "pixie", label: "Pixie", cut: "pixie", back: [], front: [], extras: "" },
  { id: "low-braids", label: "Two braids", cut: "short", back: [], extras: tie(66, 492, "#8FE3DC", 0.34) + tie(424, 492, "#8FE3DC", 0.34), front: [...plait([[84, 334, 28, 6], [78, 370, 28, 5], [73, 406, 27, 4], [69, 442, 25, 3], [66, 474, 22, 0]], [400, 480]), ...plait([[406, 334, 28, -6], [412, 370, 28, -5], [417, 406, 27, -4], [421, 442, 25, -3], [424, 474, 22, 0]], [400, 480]), ...pair({ d: "M56 498C44 510 46 522 54 530C60 524 64 522 68 530C76 524 84 520 84 510C82 502 78 498 74 496Z", tips: [490, 500] })] },
  { id: "half-up", label: "Half up bun", cut: "long", back: [bun(256, 6, 54)], front: [], extras: tie(256, 38, "#F28BB8", 0.46) },
  {
    id: "curly-cloud", label: "Curly cloud", cut: "short", front: [], extras: "",
    back: [{ d: cloud(CURLS), strands: CURLS.map(([x, y, r]) => curl(x, y, r * 0.62)).join("") + INNER.map(([x, y]) => curl(x, y, 26)).join(""), shine: "M60 92Q74 66 98 54M182 -18Q210 -32 238 -24M352 8Q378 16 394 36", tips: [270, 400] }],
  },
  { id: "sleek-long", label: "Sleek long", cut: "short", front: [], extras: "", back: [{ d: "M240 20C100 20 48 110 50 220C52 330 40 430 34 516C80 528 120 522 150 512H342C372 522 414 528 458 516C450 430 440 330 440 220C440 110 380 20 240 20Z", strands: "M66 240C68 340 58 430 54 512M92 260C94 350 86 440 84 516M120 300C120 380 116 450 114 512M424 240C422 340 432 430 436 512M398 260C396 350 404 440 406 516M370 300C370 380 374 450 376 512", shine: "M60 330Q58 400 52 450", tips: [360, 480] }] },
  { id: "top-knot", label: "Top knot", cut: "short", back: [bun(256, -6, 62)], front: [], extras: tie(256, 40, "#8FE3DC", 0.5) },
  { id: "side-braid", label: "Side braid", cut: "short", back: [], extras: tie(424, 494, "#C3B6EE", 0.38), front: [...plait([[402, 326, 33, -8], [410, 368, 33, -7], [417, 410, 31, -5], [422, 448, 28, -2], [424, 480, 24, 0]], [400, 480]), { d: "M412 500C400 514 404 524 412 530C418 524 424 522 428 530C438 524 446 518 444 508C440 500 434 498 430 496Z", tips: [490, 500] }] },
  { id: "mermaid", label: "Mermaid", cut: "long", back: [WAVY_BACK], front: [], extras: group("translate(108 108) rotate(-30) scale(.42) translate(-50 -50)", icon("shell")) + circle(140, 88, 6, "#FFF8EE", 'stroke="#C9B7D6" stroke-width="1.5"') + circle(88, 140, 6, "#FFF8EE", 'stroke="#C9B7D6" stroke-width="1.5"') },
];
STYLES.splice(3, 0,
  { id: "bubble-tails", label: "Bubble tails", cut: "short", back: [], front: BUBBLES.flatMap(([x, y, r]) => pair(bun(x, y, r))).map((t) => ({ ...t, tips: [360, 480] as [number, number] })), extras: BUBBLES.slice(1).flatMap(([x, y, r], i) => { const py = BUBBLES[i][1] + BUBBLES[i][2]; const m = (py + y - r) / 2; return [band((x + BUBBLES[i][0]) / 2, m, 15, 0, "#FFD66B"), band(490 - (x + BUBBLES[i][0]) / 2, m, 15, 0, "#FFD66B")]; }).join("") + tie(70, 170, "#F28BB8", 0.42, -20) + tie(424, 166, "#F28BB8", 0.42, 20) },
  { id: "curly-puffs", label: "Curly puffs", cut: "short", back: [puff(74, 62, 70), puff(420, 58, 70)], front: [], extras: tie(118, 110, "#FFD66B", 0.42, -34) + tie(376, 104, "#FFD66B", 0.42, 34) },
  { id: "heart-buns", label: "Heart buns", cut: "bob", back: [heartBun(86, 34, 72), heartBun(408, 30, 72)], front: [], extras: tie(130, 86, "#EE6B7B", 0.36, -30) + tie(364, 80, "#EE6B7B", 0.36, 30) },
);
STYLES.push(
  { id: "ringlets", label: "Ringlets", cut: "short", back: [], extras: tie(76, 178, "#C3B6EE", 0.44, -16), front: [ringlet(34, 270, 430, 25), ringlet(454, 264, 430, 25), ringlet(84, 286, 486, 29), ringlet(406, 282, 486, 29)] },
  { id: "low-bun", label: "Low bun", cut: "pixie", back: [bun(424, 330, 64)], front: [], extras: blossom(392, 288, "#FFC4DC", 1.5) + blossom(424, 272, "#FFFFFF", 1.2) + blossom(368, 312, "#FFFFFF", 1.1) },
  { id: "pineapple-puff", label: "Pineapple puff", cut: "pixie", back: [puff(252, 2, 76)], front: [], extras: tie(252, 52, "#6FB4F0", 0.5) },
);
export const HAIRSTYLES = STYLES;
export const hairstyleById = (id: string) => HAIRSTYLES.find((s) => s.id === id) ?? HAIRSTYLES[0];
