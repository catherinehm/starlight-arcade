import { icon, type IconName } from "../../shared/art/icons";
import { circle, darken, ellipse, group, INK, lighten, line, path, twinklePath } from "../../shared/art/svg";
import { type CharacterFace, type EyeShape, faceById } from "./data/faces";
import { hairHex } from "./data/hairColours";
import { HAIR_OUTLINE, type HairZone, hairstyleById } from "./data/hairstyles";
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
  thumbnailDataUrl: string;
}
export const CHARACTER_VIEWBOX = "20 0 560 680";

export const NO_EYES: EyeMakeup = { shimmer: false, linerStyle: "none", sparkleAccents: false };
export const NO_CHEEKS: CheekMakeup = { shimmer: false, cheekStickers: [] };
export const NO_LIPS: LipMakeup = { finish: "none", sparkle: false };
export const oneColour = (id: string): Record<HairZone, string> => ({ base: id, bangs: id, streaks: id, tips: id, underlayer: id });
export function freshLook(faceId: string): Look {
  const face = faceById(faceId);
  return { characterFaceId: face.id, hairstyleId: face.hairstyleId, hairZones: oneColour(face.hairColour), makeup: { eyes: NO_EYES, cheeks: NO_CHEEKS, lips: NO_LIPS } };
}

const mirror = (body: string) => `<g transform="translate(600 0) scale(-1 1)">${body}</g>`;
const twinkle = (x: number, y: number, r: number, fill = "#fff") => path(twinklePath(x, y, r), fill, `stroke="${INK}" stroke-width="1.5"`);

/** Eye outline and lash line for each shape, for the viewer's left eye centred on 0 0. */
const EYES: Record<EyeShape, { open: string; lash: string; lid: string; tall: number }> = {
  round: { open: "M-29 2C-28 -38 26 -40 29 -4C28 34 -24 38 -29 2Z", lash: "M-35 2C-30 -44 24 -46 32 -8", lid: "M-40 -4C-34 -70 30 -72 36 -14C24 -46 -30 -44 -40 -4Z", tall: 1 },
  cat: { open: "M-32 -10C-22 -36 22 -34 28 2C18 32 -18 32 -32 -10Z", lash: "M-44 -22C-30 -40 18 -44 31 -2", lid: "M-50 -26C-34 -68 26 -66 36 -6C20 -44 -28 -44 -50 -26Z", tall: 0.92 },
  soft: { open: "M-30 6C-26 -34 24 -38 29 -6C26 32 -20 38 -30 6Z", lash: "M-38 14C-34 -38 22 -46 33 -8", lid: "M-44 10C-40 -66 26 -72 37 -14C22 -46 -30 -42 -44 10Z", tall: 0.95 },
  sparkly: { open: "M-31 0C-30 -44 28 -46 31 -4C30 40 -26 42 -31 0Z", lash: "M-38 0C-32 -50 26 -52 34 -8", lid: "M-43 -6C-36 -76 32 -78 38 -14C26 -52 -30 -50 -43 -6Z", tall: 1.1 },
  cool: { open: "M-31 -4C-22 -34 22 -36 29 -6C28 28 -22 34 -31 -4Z", lash: "M-42 -8C-26 -40 20 -44 33 -8", lid: "M-48 -12C-30 -68 28 -70 38 -14C22 -44 -26 -42 -48 -12Z", tall: 0.82 },
  sweet: { open: "M-28 6C-30 -36 24 -42 28 -2C28 34 -18 40 -28 6Z", lash: "M-35 8C-34 -44 22 -50 32 -6", lid: "M-41 4C-38 -72 28 -76 36 -12C24 -50 -28 -46 -41 4Z", tall: 1.02 },
};

function eye(face: CharacterFace, makeup: EyeMakeup, uid: string): string {
  const e = EYES[face.eyeShape];
  const shadow = shadowHex(makeup.eyeshadowColour);
  const colour = face.eyeColour;
  const liner = {
    none: line(e.lash, INK, 7),
    thin: line(e.lash, INK, 9) + line("M-24 24Q0 38 22 22", INK, 3),
    wing: line(e.lash, INK, 11) + path("M-32 -8Q-50 -16 -66 -34Q-54 -6 -30 8Z", INK),
    "cute-flick": line(e.lash, INK, 9) + line("M-34 -12Q-46 -16 -54 -26M-37 0Q-48 0 -58 -6M-28 -24Q-36 -32 -40 -42", INK, 5),
    sparkle: line(e.lash, INK, 9) + path("M-32 -8Q-46 -14 -58 -28Q-50 -4 -30 6Z", "#9C86D9") + twinkle(-62, -34, 11, "#FFD66B") + twinkle(-48, 6, 7, "#fff"),
  }[makeup.linerStyle];
  return (
    (shadow ? path(e.lid, shadow, 'opacity=".9"') : "") +
    (makeup.shimmer ? [[-26, -42, 6], [0, -54, 7], [22, -42, 6], [-12, -48, 4], [12, -50, 4]].map(([x, y, r]) => path(twinklePath(x, y, r), "#fff")).join("") : "") +
    `<clipPath id="${uid}"><path d="${e.open}"/></clipPath>` +
    path(e.open, "#fff") +
    `<g clip-path="url(#${uid})">${ellipse(1, 0, 23, 31 * e.tall, darken(colour, 0.5))}${ellipse(1, 9, 19, 24 * e.tall, colour)}${ellipse(1, 18, 13, 12, lighten(colour, 0.55))}${ellipse(1, 0, 10, 15, "#22223A")}${circle(-8, -13, 8.5, "#fff")}${circle(10, 12, 4.5, "#fff")}${path(twinklePath(11, -8, 6), "#fff")}</g>` +
    liner +
    line("M-33 -16L-42 -22M-24 -28L-30 -37", INK, makeup.linerStyle === "none" ? 5 : 0) +
    (makeup.sparkleAccents ? twinkle(-34, 40, 9, "#FFD66B") + twinkle(-14, 48, 6, "#fff") + twinkle(-50, 24, 6, "#fff") : "")
  );
}

function lips(makeup: LipMakeup, skin: string): string {
  const colour = lipHex(makeup.colour);
  if (makeup.finish === "none" || !colour) return line("M282 396Q300 412 318 396", INK, 5) + line("M294 416Q300 419 306 416", darken(skin, 0.25), 3);
  const shape = path("M272 396Q284 384 294 387Q300 391 306 387Q316 384 328 396Q318 420 300 420T272 396Z", colour, `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`) + line("M276 397Q300 406 324 397", darken(colour, 0.5), 3);
  return (
    shape +
    (makeup.finish === "gloss" ? path("M286 408Q296 414 310 409Q300 419 286 408Z", "#fff", 'opacity=".85"') + ellipse(290, 392, 5, 2, "#fff", 'opacity=".7"') : "") +
    (makeup.sparkle ? path(twinklePath(288, 410, 6), "#fff") + path(twinklePath(308, 412, 7), "#fff") + path(twinklePath(318, 397, 5), "#fff") : "")
  );
}

function cheeks(makeup: CheekMakeup): string {
  const blush = blushHex(makeup.blushColour);
  const side = ellipse(222, 370, blush ? 27 : 20, blush ? 16 : 11, blush ?? "#F59AB5", `opacity="${blush ? 0.8 : 0.45}"`) + (blush ? line("M212 364L206 376M224 364L218 376M236 364L230 376", "#fff", 2.5, 'opacity=".7"') : "") + (makeup.shimmer ? path(twinklePath(208, 356, 8), "#fff") + path(twinklePath(238, 362, 6), "#fff") + path(twinklePath(222, 384, 6), "#fff") : "");
  return side + mirror(side) + makeup.cheekStickers.map((s) => group(`translate(${s.x} ${s.y}) rotate(${s.rotation}) scale(${(s.scale * 30) / 100}) translate(-50 -50)`, icon(s.stickerId as IconName))).join("");
}

/** The whole character as SVG markup in CHARACTER_VIEWBOX. `uid` must be unique in the page. */
export function characterMarkup(look: Look, uid: string): string {
  const face = faceById(look.characterFaceId);
  const style = hairstyleById(look.hairstyleId);
  const skin = face.skinTone;
  const paint = (markup: string, zone: HairZone) => {
    const c = hairHex(look.hairZones[zone]);
    return `<g data-zone="${zone}" ${HAIR_OUTLINE}>${markup.replaceAll("{c}", c).replaceAll("{d}", darken(c, 0.35)).replaceAll("{l}", lighten(c, 0.5)).replaceAll("{u}", uid)}</g>`;
  };
  const outline = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
  const leftEye = group("translate(243 320)", eye(face, look.makeup.eyes, `${uid}eye`));
  const brow = line("M216 268Q238 254 262 264", darken(hairHex(look.hairZones.base), 0.45), 6, 'stroke-linecap="round" opacity=".85"');
  return (
    paint(style.layers.base, "base") +
    paint(style.layers.tips, "tips") +
    paint(style.layers.underlayer, "underlayer") +
    `<g ${outline}>${path("M264 400V486Q250 510 176 528Q128 544 122 690H478Q472 544 424 528Q350 510 336 486V400Z", skin)}${path("M206 520Q236 590 300 590T394 520L424 528Q472 544 478 690H122Q128 544 176 528Z", face.top)}${path("M264 452Q300 478 336 452V474Q300 496 264 474Z", darken(skin, 0.18), 'stroke="none"')}</g>` +
    group("translate(300 620) scale(.44) translate(-50 -50)", icon("heart", { colour: "#FFF8EE" })) +
    `<g ${outline}>${ellipse(184, 322, 17, 24, skin)}${ellipse(416, 322, 17, 24, skin)}${path("M188 260C184 344 212 400 262 432Q300 454 338 432C388 400 416 344 412 260C412 150 188 150 188 260Z", skin)}</g>` +
    `<g stroke="none" stroke-linecap="round" stroke-linejoin="round">${cheeks(look.makeup.cheeks)}${line("M297 364Q300 368 304 364", darken(skin, 0.3), 4)}${lips(look.makeup.lips, skin)}${leftEye}${mirror(group("translate(243 320)", eye(face, look.makeup.eyes, `${uid}eyer`)))}</g>` +
    paint(style.front, "base") +
    paint(style.layers.bangs, "bangs") +
    brow + mirror(brow) +
    paint(style.layers.streaks, "streaks") +
    paint(style.frontTips, "tips") +
    `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${style.extras}</g>`
  );
}
