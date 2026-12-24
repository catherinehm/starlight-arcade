import type { ColourFamily, ColourSwatch } from "../../../shared/types";

export const NAIL_PALETTE_MIN = 30;
const s = (id: string, hex: string, family: ColourFamily, glitter?: boolean): ColourSwatch => ({ id, hex, family, ...(glitter && { glitter }) });

export const NAIL_COLOURS: ColourSwatch[] = [
  s("blush-pink", "#F6B8CC", "pastel"), s("bubblegum", "#F79AC0", "pastel"), s("lavender", "#C3B6EE", "pastel"), s("lilac", "#DDB9EC", "pastel"),
  s("baby-blue", "#9FD3F2", "pastel"), s("aqua", "#8FE3DC", "pastel"), s("mint", "#A9E8C5", "pastel"), s("peach", "#FFCBA8", "pastel"), s("lemon", "#FFEFA0", "pastel"),
  s("snow-white", "#FFFFFF", "light"), s("cream", "#FFF3DC", "light"), s("shell-pink", "#FBDCD6", "light"), s("sky-mist", "#DDF1FB", "light"),
  s("ruby-red", "#C8193C", "bold"), s("warm-coral", "#FF7657", "bold"), s("tangerine", "#FF9A2E", "bold"), s("sunshine", "#FFD02E", "bold"),
  s("emerald", "#0F9D63", "bold"), s("teal", "#17A8A0", "bold"), s("royal-blue", "#2B5FE0", "bold"), s("violet", "#7C46D6", "bold"), s("hot-pink", "#EE3D8F", "bold"),
  s("electric-magenta", "#FF1FC0", "neon"), s("neon-cyan", "#19F0FF", "neon"), s("neon-lime", "#B6FF2E", "neon"), s("neon-orange", "#FF6A13", "neon"),
  s("jet-black", "#17171C", "dark"), s("midnight-navy", "#18244F", "dark"), s("deep-plum", "#561B52", "dark"), s("forest", "#1D4A36", "dark"), s("chocolate", "#54301F", "dark"), s("wine", "#701A31", "dark"),
  s("gold", "#E3B23C", "metallic"), s("silver", "#BFC7D3", "metallic"), s("rose-gold", "#DE9C8D", "metallic"), s("bronze", "#A8703A", "metallic"),
  s("pink-glitter", "#F48DB8", "metallic", true), s("purple-glitter", "#9C86D9", "metallic", true), s("teal-glitter", "#4FC4BD", "metallic", true), s("midnight-glitter", "#2B2F63", "metallic", true),
];
const BY_ID = new Map(NAIL_COLOURS.map((c) => [c.id, c]));
export const nailHex = (id: string) => BY_ID.get(id)?.hex ?? "#FFFFFF";
export const nailSwatch = (id: string) => BY_ID.get(id);
