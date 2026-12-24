import { designUrl } from "../../shared/art/design";
import { icon, type IconName } from "../../shared/art/icons";
import { darken, edge, ellipse, group, lighten, line, mix, path, twinklePath } from "../../shared/art/svg";
import { faceById } from "./data/faces";
import { hairHex } from "./data/hairColours";
import { CUTS, HAIR_ZONES, type HairZone, hairstyleById, type Tress } from "./data/hairstyles";
import { blushHex, type CheekMakeup, type EyeMakeup, type LipMakeup, lipHex, shadowHex } from "./data/makeup";

export interface Look {
  characterFaceId: string;
  hairstyleId: string;
  hairZones: Record<HairZone, string>;
  makeup: { eyes: EyeMakeup; cheeks: CheekMakeup; lips: LipMakeup };
}
export interface HairMakeupLook extends Look {
  id: string;
  createdAt: string;
  /** Older saves hold a picture here. The Lookbook now draws the look itself. */
  thumbnailDataUrl: string;
}
/** The girl from the approved picture fills 0 0 500 528; buns and flowers reach a little above. */
export const CHARACTER_VIEWBOX = "-14 -76 528 604";

export const NO_EYES: EyeMakeup = { shimmer: false, linerStyle: "none", sparkleAccents: false };
export const NO_CHEEKS: CheekMakeup = { shimmer: false, cheekStickers: [] };
export const NO_LIPS: LipMakeup = { finish: "none", sparkle: false };
export const oneColour = (id: string): Record<HairZone, string> => ({ base: id, bangs: id, streaks: id, tips: id, underlayer: id });
export function freshLook(faceId: string): Look {
  const face = faceById(faceId);
  return { characterFaceId: face.id, hairstyleId: face.hairstyleId, hairZones: face.hair, makeup: { eyes: NO_EYES, cheeks: NO_CHEEKS, lips: NO_LIPS } };
}

/** Turns the painting's greys into shades of one colour, from deep shadow to bright shine. */
function tint(id: string, hex: string): string {
  const night = "#181A36";
  const steps = [mix(hex, night, 0.86), mix(hex, night, 0.42), hex, mix(hex, "#ffffff", 0.42), mix(hex, "#ffffff", 0.85)];
  const row = (from: number) => steps.map((s) => (parseInt(s.slice(from, from + 2), 16) / 255).toFixed(3)).join(" ");
  return `<filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feComponentTransfer><feFuncR type="table" tableValues="${row(1)}"/><feFuncG type="table" tableValues="${row(3)}"/><feFuncB type="table" tableValues="${row(5)}"/></feComponentTransfer></filter>`;
}
const layer = (name: string, filter?: string) => `<image href="${designUrl(`g-${name}`)}" width="500" height="528"${filter ? ` filter="url(#${filter})"` : ""}/>`;
const twinkle = (x: number, y: number, r: number, fill = "#FFFFFF") => path(twinklePath(x, y, r), fill, `stroke="${edge(fill)}" stroke-width=".8"`);

/** Her two eyes: middle, and how far each leans. */
const EYES = [{ x: 171, y: 262, turn: 8, out: -1 }, { x: 303, y: 242, turn: -6, out: 1 }];
const atEye = (body: string) => EYES.map((e) => `<g transform="translate(${e.x} ${e.y}) rotate(${e.turn}) scale(${-e.out} 1)">${body}</g>`).join("");

/** Eyeshadow goes under the lashes. Drawn for an eye whose outer corner is on the left. */
function shadow(makeup: EyeMakeup, uid: string): string {
  const colour = shadowHex(makeup.eyeshadowColour);
  if (!colour && !makeup.shimmer) return "";
  const lid = "M-46 0C-44 -46 28 -56 42 -8C24 -34 -22 -34 -46 0Z";
  return `<filter id="${uid}soft" x="-.3" y="-.4" width="1.6" height="1.8"><feGaussianBlur stdDeviation="2.2"/></filter>` + atEye((colour ? path(lid, colour, `filter="url(#${uid}soft)" opacity=".85"`) + path("M-52 -8C-42 -40 -10 -44 6 -40C-16 -36 -34 -24 -46 -2Z", darken(colour, 0.2), `filter="url(#${uid}soft)" opacity=".5"`) : "") + (makeup.shimmer ? [[-34, -24, 5], [-18, -36, 6.5], [2, -40, 5], [20, -34, 6]].map(([x, y, r]) => path(twinklePath(x, y, r), "#fff")).join("") : ""));
}
function liner(makeup: EyeMakeup): string {
  const black = "#221B2C";
  const lash = 'stroke-linecap="round"';
  const upper = line("M-40 -8C-28 -34 16 -40 33 -12", black, 6, lash);
  const drawn = {
    none: "",
    thin: line("M-40 -8C-28 -34 16 -40 33 -12", black, 5, lash) + line("M-24 30Q-2 40 18 27", black, 2.2, lash),
    wing: upper + path("M-30 -16Q-50 -20 -64 -36Q-56 -8 -34 4Z", black),
    "cute-flick": upper + line("M-38 -6Q-50 -8 -60 -18M-38 2Q-50 4 -62 -2M-36 -14Q-46 -20 -52 -32", black, 3.6, lash),
    sparkle: upper + path("M-30 -14Q-48 -20 -60 -32Q-54 -8 -34 4Z", "#8F6CC8") + twinkle(-64, -40, 9, "#FFD457") + twinkle(-52, 2, 5.5),
  }[makeup.linerStyle];
  const accents = makeup.sparkleAccents ? twinkle(-36, 32, 7, "#FFD457") + twinkle(-20, 40, 5) + twinkle(-48, 20, 5) : "";
  return drawn || accents ? atEye(drawn + accents) : "";
}

function lips(makeup: LipMakeup): string {
  const colour = lipHex(makeup.colour);
  if (makeup.finish === "none" || !colour) return "";
  const body =
    path("M-22 -1C-13 -9 -6 -9 0 -6C6 -9 13 -9 22 -3C14 12 -10 13 -22 -1Z", colour, `stroke="${edge(colour)}" stroke-width="1.6" stroke-linejoin="round"`) +
    line("M-21 -1C-8 4 8 4 21 -3", darken(colour, 0.45), 1.6, 'stroke-linecap="round"') +
    (makeup.finish === "gloss" ? path("M-9 5.500Q1 9 10 4.500Q2 11 -9 5.500Z", "#fff", 'opacity=".85"') + ellipse(-8, -4.5, 3.4, 1.3, "#fff", 'opacity=".75"') : line("M-10 7Q0 10 9 6", lighten(colour, 0.45), 1.8, 'stroke-linecap="round" opacity=".7"')) +
    (makeup.sparkle ? [[-10, 4, 4], [5, 5, 4.6], [13, -2, 3.4]].map(([x, y, r]) => path(twinklePath(x, y, r), "#fff")).join("") : "");
  return group("translate(244 327) rotate(-7)", body);
}

const CHEEKS = [{ x: 172, y: 304, turn: 6 }, { x: 310, y: 286, turn: -8 }];
function cheeks(makeup: CheekMakeup, uid: string): string {
  const blush = blushHex(makeup.blushColour);
  const one =
    (blush ? ellipse(0, 0, 30, 18, blush, `filter="url(#${uid}cheek)" opacity=".78"`) + line("M-10 -6L-14 5M0 -6L-4 5M10 -6L6 5", "#fff", 1.8, 'stroke-linecap="round" opacity=".6"') : "") +
    (makeup.shimmer ? path(twinklePath(-14, -9, 6), "#fff") + path(twinklePath(13, -4, 5), "#fff") + path(twinklePath(0, 10, 5), "#fff") : "");
  const stickers = makeup.cheekStickers.map((s, i) => group(`translate(${CHEEKS[i % 2].x + s.x} ${CHEEKS[i % 2].y + s.y}) rotate(${s.rotation}) scale(${(s.scale * 28) / 100}) translate(-50 -50)`, icon(s.stickerId as IconName))).join("");
  return (one ? `<filter id="${uid}cheek" x="-.4" y="-.6" width="1.8" height="2.2"><feGaussianBlur stdDeviation="5"/></filter>${CHEEKS.map((c) => group(`translate(${c.x} ${c.y}) rotate(${c.turn})`, one)).join("")}` : "") + stickers;
}

const GLASSES = `<g fill="rgb(255 255 255 / .12)" stroke="#5A4038" stroke-width="4.5" stroke-linecap="round"><circle cx="173" cy="266" r="47"/><circle cx="305" cy="246" r="47"/><path d="M220 257Q238 243 258 253M126 264L112 262M352 238L364 234" fill="none"/><path d="M142 240Q152 228 166 226M274 220Q284 208 298 206" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/></g>`;

/** Shoulders and hood behind shorter hair, where the painting only shows hair. */
const SHOULDERS =
  path("M40 527C54 476 74 454 98 444C108 412 138 388 170 376L222 370H300C352 372 392 390 412 408C430 425 436 445 436 462C446 480 452 505 456 527Z", "#17687C", 'stroke="#0C3F50" stroke-width="2"') +
  path("M300 364C346 370 382 382 398 394C396 418 366 430 330 426L300 404Z", "#4A3192") + path("M170 380C160 396 160 412 168 430L222 420V370C200 370 182 374 170 380Z", "#4A3192") +
  line("M98 444C120 456 150 462 172 474M412 408C396 430 360 440 336 440M120 527C118 500 112 480 100 466M392 527C394 500 402 480 416 464", "#0F4F62", 2.4, 'stroke-linecap="round"');
/** Hair at the back of the neck. */
const NAPE: Tress = { d: "M126 226C112 290 122 350 170 392L222 384H300L336 392C372 350 374 280 356 220Z", strands: "M142 290C142 330 158 360 182 384M160 300C164 340 180 362 204 380M340 280C344 330 330 360 312 380M352 270C356 320 344 356 326 386" };

/** The whole character as SVG markup in CHARACTER_VIEWBOX. `uid` must be unique in the page. */
export function characterMarkup(look: Look, uid: string): string {
  const face = faceById(look.characterFaceId);
  const style = hairstyleById(look.hairstyleId);
  const hex = Object.fromEntries(HAIR_ZONES.map((z) => [z, hairHex(look.hairZones[z])])) as Record<HairZone, string>;
  const zone = (name: HairZone, body: string) => (body ? `<g data-zone="${name}" data-colour="${hex[name]}">${body}</g>` : "");
  const long = style.cut === "long";
  const cut = style.cut === "long" ? undefined : CUTS[style.cut];
  let gradients = "";

  const tress = (t: Tress, colour: string, id: string) => {
    gradients += `<linearGradient id="${uid}${id}" x1="0" y1="0" x2=".25" y2="1"><stop stop-color="${lighten(colour, 0.2)}"/><stop offset=".45" stop-color="${colour}"/><stop offset="1" stop-color="${mix(colour, "#1B1C40", 0.24)}"/></linearGradient>`;
    return (
      path(t.d, `url(#${uid}${id})`, `stroke="${mix(colour, "#181A36", 0.62)}" stroke-width="2.2" stroke-linejoin="round"`) +
      (t.strands ? line(t.strands, mix(colour, "#181A36", 0.4), 1.8, 'stroke-linecap="round" opacity=".7"') : "") +
      (t.shine ? line(t.shine, lighten(colour, 0.65), 6, 'stroke-linecap="round" opacity=".7"') : "")
    );
  };
  /** The tips colour, fading in over the end of a lock. */
  const ends = (t: Tress, id: string) => {
    if (!t.tips) return "";
    gradients += `<linearGradient id="${uid}${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${t.tips[0]}" y2="${t.tips[1]}"><stop stop-color="${hex.tips}" stop-opacity="0"/><stop offset="1" stop-color="${hex.tips}" stop-opacity=".92"/></linearGradient>`;
    return path(t.d, `url(#${uid}${id})`) + (t.strands ? line(t.strands, mix(hex.tips, "#181A36", 0.35), 1.4, `stroke-linecap="round" opacity=".3"`) : "");
  };
  const pieces = (list: Tress[], id: string) => list.map((t, i) => zone("base", tress(t, hex.base, `${id}${i}`)) + zone("tips", ends(t, `${id}t${i}`))).join("");

  const back = pieces(style.back, "b") + (style.extrasBack ?? "") + (long ? "" : zone("underlayer", tress(NAPE, mix(hex.underlayer, "#181A36", 0.25), "n")) + SHOULDERS);
  const front = pieces(style.front, "f");
  const over = pieces(style.over ?? [], "o");
  const filters = tint(`${uid}B`, hex.base) + tint(`${uid}F`, hex.bangs) + tint(`${uid}S`, hex.streaks) + tint(`${uid}T`, hex.tips) + tint(`${uid}U`, hex.underlayer) + tint(`${uid}I`, face.eyeColour) + (face.skinTone ? tint(`${uid}K`, face.skinTone) : "");
  // Short cuts end higher than the painted tips, so the tips colour fades in just above the cut.
  const fade = style.cut === "pixie" ? [170, 262] : style.cut === "short" ? [215, 325] : [285, 385];
  const painted =
    zone("base", layer("base", `${uid}B`)) +
    zone("tips", long ? layer("tips", `${uid}T`) : `<g mask="url(#${uid}m)">${layer("base", `${uid}T`)}</g>`) +
    zone("underlayer", long ? layer("under", `${uid}U`) : "") +
    zone("bangs", layer("bangs", `${uid}F`)) +
    zone("streaks", layer("streaks", `${uid}S`));
  const crown = cut
    ? `<clipPath id="${uid}c"><path d="${cut.clip}"/></clipPath><mask id="${uid}m" maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="528"><linearGradient id="${uid}mg" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${fade[0]}" y2="${fade[1]}"><stop stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><rect width="500" height="528" fill="url(#${uid}mg)"/></mask><g clip-path="url(#${uid}c)">${painted}</g>`
    : painted;
  return (
    filters + `<defs>${gradients}</defs>` + back +
    layer(long ? "body" : "bodyclean") +
    (face.skinTone ? layer("skinmap", `${uid}K`) : layer("skin")) +
    layer("brow", `${uid}B`) +
    cheeks(look.makeup.cheeks, uid) + shadow(look.makeup.eyes, uid) +
    layer("fixed") + layer("iris", `${uid}I`) +
    liner(look.makeup.eyes) + lips(look.makeup.lips) +
    (face.glasses ? GLASSES : "") +
    front + crown + over + style.extras
  );
}
