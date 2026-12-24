import { circle, ellipse, INK, path } from "../../../shared/art/svg";

export const HAIR_ZONES = ["base", "bangs", "streaks", "tips", "underlayer"] as const;
export type HairZone = (typeof HAIR_ZONES)[number];

/**
 * Hair is drawn in a 0 0 600 680 box. In every string {c} is the zone's colour,
 * {d} a darker and {l} a lighter shade of it, and {u} a unique prefix for clip ids.
 */
export interface Hairstyle {
  id: string;
  label: string;
  layers: Record<HairZone, string>;
  /** Base-coloured parts in front of the face: the crown and any braids. */
  front: string;
  /** Tips of parts that sit in front. */
  frontTips: string;
  /** Hair ties and clips. */
  extras: string;
}

const mirror = (body: string) => `<g transform="translate(600 0) scale(-1 1)">${body}</g>`;
const both = (body: string) => body + mirror(body);
const hair = (d: string) => path(d, "{c}");
const strand = (d: string) => path(d, "none", 'stroke="{d}" stroke-width="4"');
const shine = (d: string) => path(d, "none", 'stroke="{l}" stroke-width="9"');
/** The part of `body` below a wavy line at height y. */
const below = (body: string, y: number, id: string) =>
  `<clipPath id="{u}${id}"><path d="M-40 ${y}${"q20 -26 40 0t40 0".repeat(9)}V760H-40Z"/></clipPath><g clip-path="url(#{u}${id})">${body}</g>`;

const CROWN = hair("M168 340C120 30 480 30 432 340Q420 330 410 300C406 214 372 188 300 186C228 188 194 214 190 300Q180 330 168 340Z") + shine("M206 186Q240 138 296 132") + strand("M300 114V160M250 124Q236 150 230 184M350 124Q364 150 370 184");

const BANGS = {
  straight: hair("M190 296C186 180 250 158 300 158C350 158 414 180 410 296Q394 280 388 256Q372 290 354 264Q338 294 319 266Q300 296 281 266Q262 294 246 264Q228 290 212 256Q206 280 190 296Z") + strand("M246 262Q244 220 262 186M281 264Q282 220 290 180M319 264Q318 220 310 180M354 262Q356 220 338 186"),
  swept: hair("M238 164C330 138 414 188 412 308Q390 288 380 254Q326 286 236 264Q208 274 190 300C180 212 206 180 238 164Z") + strand("M236 264Q286 226 296 176M380 254Q366 214 330 190M300 264Q340 244 348 218"),
  curtain: both(hair("M302 160C288 226 252 250 224 262Q200 276 190 312C178 204 226 158 302 160Z") + strand("M286 180Q256 226 212 252")),
  wispy: hair("M190 292C186 180 250 158 300 158C350 158 414 180 410 292Q396 262 386 232Q378 262 362 274Q356 246 340 222Q336 256 318 276Q306 250 300 222Q290 258 272 274Q266 246 262 224Q250 262 230 272Q222 250 216 232Q206 262 190 292Z"),
};

const lock = (length: number, flick = 0) => hair(`M196 250C168 290 164 ${length - 70} ${182 - flick} ${length}C${206 - flick / 2} ${length - 26} 218 ${length - 90} 208 330Q204 286 212 262Z`) + strand(`M192 300Q184 ${(300 + length) / 2} ${188 - flick / 2} ${length - 30}`);
const nape = (length: number) => both(hair(`M300 300H206C176 380 190 ${length - 40} 214 ${length}Q236 ${length - 6} 246 ${length - 34}Q262 ${length - 12} 276 ${length - 30}L300 ${length - 60}Z`));
const bun = (x: number, y: number, r: number) => circle(x, y, r, "{c}") + strand(`M${x - r * 0.6} ${y + r * 0.3}Q${x - r * 0.5} ${y - r * 0.7} ${x + r * 0.3} ${y - r * 0.5}Q${x + r * 0.7} ${y} ${x + r * 0.1} ${y + r * 0.4}Q${x - r * 0.3} ${y + r * 0.3} ${x - r * 0.1} ${y - r * 0.05}`) + shine(`M${x - r * 0.72} ${y - r * 0.2}Q${x - r * 0.6} ${y - r * 0.6} ${x - r * 0.3} ${y - r * 0.74}`);
const bead = (x: number, y: number, turn = 0, size = 1) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${path("M0 26C-34 14 -34 -22 -6 -26Q2 -8 0 26Z", "{c}")}${path("M0 26C34 14 34 -22 6 -26Q-2 -8 0 26Z", "{c}")}</g>`;
const tie = (x: number, y: number, colour = "#F07FA8", size = 1) => `<g transform="translate(${x} ${y}) scale(${size})">${path("M0 0L-26 -17Q-33 0 -26 17Z", colour)}${path("M0 0L26 -17Q33 0 26 17Z", colour)}${circle(0, 0, 8, "#FFD66B")}</g>`;

interface Recipe {
  id: string;
  label: string;
  bangs: keyof typeof BANGS;
  /** Hair behind the head, drawn in the base colour. */
  back: string;
  /** Where the tips colour begins on the back hair. */
  tipsFrom: number;
  lockLength: number;
  lockFlick?: number;
  napeLength?: number;
  front?: string;
  frontTips?: string;
  extras?: string;
}
const SHORT_BACK = hair("M172 300C160 380 178 430 214 452H386C422 430 440 380 428 300Z");

const RECIPES: Recipe[] = [
  { id: "space-buns", label: "Space buns", bangs: "straight", back: both(bun(176, 134, 62)) + SHORT_BACK, tipsFrom: 900, lockLength: 470, lockFlick: 14, extras: tie(206, 176) + tie(394, 176) },
  {
    id: "twin-tails", label: "Twin tails", bangs: "straight", tipsFrom: 470, lockLength: 420,
    back: both(hair("M178 210C96 160 30 260 52 380C66 460 34 510 60 590Q82 566 88 540Q92 590 124 610Q124 570 134 546Q152 566 168 560C146 460 190 330 200 250Z") + strand("M150 240Q84 300 100 420T96 540M170 262Q124 340 134 520") + shine("M92 262Q66 300 72 350")) + SHORT_BACK,
    extras: tie(176, 226) + tie(424, 226),
  },
  { id: "layered-bob", label: "Bob", bangs: "wispy", back: hair("M300 110C140 110 128 260 138 400Q128 450 96 462Q138 492 186 474Q240 490 300 486Q360 490 414 474Q462 492 504 462Q472 450 462 400C472 260 460 110 300 110Z") + strand("M156 330Q150 410 160 460M444 330Q450 410 440 460"), tipsFrom: 418, lockLength: 440, lockFlick: 20 },
  { id: "long-waves", label: "Long waves", bangs: "curtain", back: hair("M300 104C130 104 128 250 136 320C142 372 92 396 104 452C114 498 78 530 96 580C108 616 150 640 192 626H408C450 640 492 616 504 580C522 530 486 498 496 452C508 396 458 372 464 320C472 250 470 104 300 104Z") + both(strand("M158 330Q160 390 136 430T134 560M182 440Q160 490 172 600")), tipsFrom: 524, lockLength: 500, lockFlick: 10, napeLength: 580 },
  {
    id: "braided-crown", label: "Braided crown", bangs: "curtain", tipsFrom: 448, lockLength: 430, napeLength: 510,
    back: hair("M172 300C142 380 130 440 150 520Q190 556 230 540H370Q410 556 450 520C470 440 458 380 428 300Z") + both(strand("M176 380Q160 460 178 524")),
    front: [[172, 268, 8], [180, 218, 24], [204, 172, 42], [242, 138, 62], [286, 122, 82], [330, 124, 100], [372, 146, 122], [404, 182, 142], [424, 228, 160], [430, 276, 174]].map(([x, y, t]) => bead(x, y, t, 0.92)).join(""),
    extras: [[204, 172, "#fff"], [300, 120, "#F6B8CC"], [396, 172, "#fff"]].map(([x, y, col]) => [0, 72, 144, 216, 288].map((a) => circle(Number(x) + 9 * Math.cos((a * Math.PI) / 180), Number(y) + 9 * Math.sin((a * Math.PI) / 180), 7, String(col), 'stroke-width="2.5"')).join("") + circle(Number(x), Number(y), 6, "#FFD66B", 'stroke-width="2.5"')).join(""),
  },
  {
    id: "high-ponytail", label: "High ponytail", bangs: "swept", tipsFrom: 452, lockLength: 440, lockFlick: 8,
    back: hair("M284 122C300 30 470 20 512 150C548 270 470 330 522 440C540 500 512 560 474 592Q478 550 462 526Q452 570 420 584C440 500 392 430 420 330C436 240 400 160 330 140Z") + strand("M340 104Q440 80 460 190T470 420M390 140Q440 220 432 360T446 520") + shine("M380 66Q446 66 474 126") + SHORT_BACK,
    extras: tie(316, 116, "#5FC9C3", 1.15),
  },
  { id: "side-swept", label: "Side swept", bangs: "swept", back: hair("M300 106C140 106 136 240 146 330C150 420 120 480 138 590Q176 572 196 600Q240 580 300 592Q360 580 404 600Q424 572 462 590C480 480 450 420 454 330C464 240 460 106 300 106Z") + both(strand("M166 340Q168 460 158 560M190 460Q186 520 194 580")), tipsFrom: 500, lockLength: 470, napeLength: 560, extras: `<g transform="translate(386 214) rotate(35)">${path("M-26 -7H26V7H-26Z", "#FFD66B")}</g><g transform="translate(396 238) rotate(35)">${path("M-26 -7H26V7H-26Z", "#F07FA8")}</g>` },
  { id: "pixie", label: "Pixie", bangs: "swept", back: hair("M300 104C150 100 128 230 144 330L120 352L154 372L140 408L186 408L196 436H404L414 408L460 408L446 372L480 352L456 330C472 230 450 100 300 104Z"), tipsFrom: 362, lockLength: 380, lockFlick: 14, napeLength: 460 },
  {
    id: "low-braids", label: "Two braids", bangs: "straight", back: SHORT_BACK, tipsFrom: 900, lockLength: 400,
    front: both([[186, 432], [176, 474], [168, 516], [162, 558]].map(([x, y]) => bead(x, y, 6, 1)).join("")),
    frontTips: both(hair("M156 590Q126 620 140 656Q152 640 158 654Q172 640 184 652Q188 616 166 590Z")),
    extras: tie(160, 588, "#5FC9C3", 0.8) + tie(440, 588, "#5FC9C3", 0.8),
  },
  { id: "half-up", label: "Half up bun", bangs: "curtain", back: bun(300, 74, 56) + hair("M300 110C140 110 134 250 142 330C146 420 112 470 130 560Q180 590 230 572H370Q420 590 470 560C488 470 454 420 458 330C466 250 460 110 300 110Z") + both(strand("M164 340Q164 450 152 544M188 450Q180 510 188 562")), tipsFrom: 470, lockLength: 460, napeLength: 540, extras: tie(300, 116, "#C3B6EE", 1.1) },
  { id: "curly-cloud", label: "Curly cloud", bangs: "wispy", back: [[150, 210, 62], [128, 292, 62], [134, 376, 60], [176, 440, 52], [196, 138, 62], [264, 98, 62], [336, 98, 62], [404, 138, 62], [450, 210, 62], [472, 292, 62], [466, 376, 60], [424, 440, 52]].map(([x, y, r]) => circle(x, y, r, "{c}")).join("") + ellipse(300, 290, 156, 186, "{c}", NO_STROKE()) + both(strand("M120 270q18 -20 30 0t-10 26M140 370q18 -20 30 0t-10 26M190 130q18 -20 30 0t-10 26")), tipsFrom: 400, lockLength: 400, lockFlick: 6, napeLength: 470 },
  { id: "sleek-long", label: "Sleek long", bangs: "straight", back: hair("M300 104C144 104 142 230 142 320V630H458V320C458 230 456 104 300 104Z") + both(strand("M164 340V616M190 470V616") + shine("M156 250Q160 210 176 180")), tipsFrom: 540, lockLength: 390, napeLength: 610 },
  { id: "top-knot", label: "Top knot", bangs: "wispy", back: bun(300, 72, 66) + SHORT_BACK, tipsFrom: 900, lockLength: 460, lockFlick: 4, extras: tie(300, 124, "#F07FA8", 1.2) },
  {
    id: "side-braid", label: "Side braid", bangs: "swept", back: SHORT_BACK, tipsFrom: 900, lockLength: 400,
    front: [[392, 440], [404, 484], [408, 530], [402, 576]].map(([x, y], i) => bead(x, y, -8 + i * 5, 1.25)).join(""),
    frontTips: hair("M396 612Q360 640 372 672Q390 656 398 672Q412 654 428 668Q430 632 408 612Z"),
    extras: tie(400, 608, "#C3B6EE", 0.9),
  },
];
function NO_STROKE() {
  return 'stroke="none"';
}

export const HAIRSTYLES: Hairstyle[] = RECIPES.map((r) => {
  const locks = both(lock(r.lockLength, r.lockFlick));
  return {
    id: r.id,
    label: r.label,
    layers: {
      base: r.back,
      bangs: BANGS[r.bangs],
      streaks: locks,
      tips: r.tipsFrom < 700 ? below(r.back, r.tipsFrom, "tb") : "",
      underlayer: nape(r.napeLength ?? 480),
    },
    front: CROWN + (r.front ?? ""),
    frontTips: below(locks, r.lockLength - 62, "tl") + (r.frontTips ?? ""),
    extras: r.extras ?? "",
  };
});
export const hairstyleById = (id: string) => HAIRSTYLES.find((s) => s.id === id) ?? HAIRSTYLES[0];
export const HAIR_OUTLINE = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
