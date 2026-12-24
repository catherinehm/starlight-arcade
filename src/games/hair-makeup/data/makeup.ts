import type { ColourFamily, ColourSwatch, StickerPlacement } from "../../../shared/types";

export const LINER_STYLES = ["none", "thin", "wing", "cute-flick", "sparkle"] as const;
export type LinerStyle = (typeof LINER_STYLES)[number];
export interface EyeMakeup { eyeshadowColour?: string; shimmer: boolean; linerStyle: LinerStyle; sparkleAccents: boolean }
export interface CheekMakeup { blushColour?: string; shimmer: boolean; cheekStickers: StickerPlacement[] }
export interface LipMakeup { finish: "none" | "gloss" | "lipstick"; colour?: string; sparkle: boolean }

const s = (id: string, hex: string, family: ColourFamily): ColourSwatch => ({ id, hex, family });
export const EYESHADOWS: ColourSwatch[] = [
  s("petal", "#F79AC0", "pastel"), s("lilac", "#BFA6F0", "pastel"), s("sky", "#8CCBF5", "pastel"), s("mint", "#8FE0C0", "pastel"), s("peach", "#FFB48C", "pastel"), s("lemon", "#FFE36E", "pastel"),
  s("magenta", "#E23A9E", "bold"), s("violet", "#7C46D6", "bold"), s("teal", "#17A8A0", "bold"), s("cobalt", "#2B5FE0", "bold"), s("coral", "#FF7657", "bold"), s("plum", "#6D2A66", "dark"), s("navy", "#2A3A78", "dark"), s("bronze", "#A8703A", "metallic"), s("gold", "#E3B23C", "metallic"), s("silver", "#BFC7D3", "metallic"),
];
export const BLUSHES: ColourSwatch[] = [
  s("baby-pink", "#FF9DBB", "pastel"), s("peach", "#FFA97F", "pastel"), s("lilac", "#C8A2F2", "pastel"), s("apricot", "#FFBE73", "pastel"),
  s("rose", "#F0628F", "bold"), s("coral", "#FF6F5E", "bold"), s("berry", "#C73A78", "bold"), s("cherry", "#E03350", "bold"),
];
export const LIP_COLOURS: ColourSwatch[] = [
  s("candy-pink", "#FF9CC2", "pastel"), s("peach", "#FFAB8A", "pastel"), s("lilac", "#C79CEB", "pastel"), s("nude-rose", "#E09A90", "pastel"),
  s("ruby-red", "#CC1B3E", "bold"), s("hot-pink", "#EE3D8F", "bold"), s("coral", "#FF6A4D", "bold"), s("violet", "#8650DB", "bold"), s("teal", "#17A8A0", "bold"), s("berry", "#8E2456", "dark"), s("plum", "#5A214F", "dark"), s("rose-gold", "#DE9C8D", "metallic"),
];
export const CHEEK_STICKERS = ["heart", "star", "flower", "butterfly", "sparkle", "strawberry", "moon", "gem"] as const;
const hex = (list: ColourSwatch[]) => (id?: string) => list.find((c) => c.id === id)?.hex;
export const shadowHex = hex(EYESHADOWS);
export const blushHex = hex(BLUSHES);
export const lipHex = hex(LIP_COLOURS);
