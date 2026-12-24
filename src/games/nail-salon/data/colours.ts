import type { ColourFamily, ColourSwatch } from "../../../shared/types";

export const NAIL_PALETTE_MIN = 30;
const s = (id: string, hex: string, family: ColourFamily, glitter?: boolean): ColourSwatch => ({ id, hex, family, ...(glitter && { glitter }) });

/** The first 35 are the bottles in the approved picture, row by row. More follow when the drawer is scrolled. */
export const NAIL_COLOURS: ColourSwatch[] = [
  s("jet-black", "#17161A", "dark"), s("midnight-navy", "#16204A", "dark"), s("emerald", "#0A8263", "bold"), s("ruby-red", "#B01A2C", "bold"), s("electric-magenta", "#DB2A8C", "neon"),
  s("royal-blue", "#27468F", "bold"), s("neon-cyan", "#3FE0EA", "neon"), s("gold", "#E0AA38", "metallic"), s("gold-glitter", "#D9AE5F", "metallic", true), s("silver", "#BDBEC2", "metallic", true),
  s("deep-plum", "#5A2958", "dark"), s("berry", "#8F356B", "dark"), s("coral-red", "#E95F60", "bold"), s("warm-coral", "#FA8170", "bold"), s("salmon", "#F7928A", "pastel"),
  s("nude", "#EFBCA4", "light"), s("rose-red", "#E4587A", "bold"), s("watermelon", "#F06F92", "bold"), s("candy-pink", "#F285A7", "pastel"), s("orchid-pink", "#EA86C0", "pastel"),
  s("blush-pink", "#F8AABF", "pastel"), s("bubblegum", "#F6A5CA", "pastel"), s("orchid", "#C67BCB", "bold"), s("violet", "#9560C4", "bold"), s("indigo", "#6B6AC6", "bold"),
  s("pink-lilac", "#EE96D6", "pastel"), s("lavender", "#B78AE2", "pastel"), s("periwinkle", "#9B8EDD", "pastel"), s("sky-blue", "#62AEE4", "bold"), s("teal", "#33B4C2", "bold"),
  s("lilac", "#CDBAE9", "pastel"), s("soft-blue", "#A0AAE9", "pastel"), s("baby-blue", "#65C7EA", "pastel"), s("aqua", "#62D5C3", "pastel"), s("sea-green", "#38BDA9", "bold"),
  s("snow-white", "#FFFFFF", "light"), s("cream", "#FFF3DC", "light"), s("shell-pink", "#FBDCD6", "light"), s("peach", "#FFCBA8", "pastel"), s("lemon", "#FFEFA0", "pastel"),
  s("mint", "#A9E8C5", "pastel"), s("sky-mist", "#DDF1FB", "light"), s("sunshine", "#FFD02E", "bold"), s("tangerine", "#FF9A2E", "bold"), s("neon-orange", "#FF6A13", "neon"),
  s("hot-pink", "#EE3D8F", "bold"), s("neon-pink", "#FF1FC0", "neon"), s("neon-lime", "#B6FF2E", "neon"), s("forest", "#1D4A36", "dark"), s("chocolate", "#54301F", "dark"),
  s("wine", "#701A31", "dark"), s("rose-gold", "#DE9C8D", "metallic"), s("bronze", "#A8703A", "metallic"), s("pink-glitter", "#F48DB8", "metallic", true), s("purple-glitter", "#9C86D9", "metallic", true),
  s("teal-glitter", "#4FC4BD", "metallic", true), s("midnight-glitter", "#2B2F63", "metallic", true), s("ruby-glitter", "#C22A48", "metallic", true), s("rose-glitter", "#E8B4B0", "metallic", true), s("ocean-glitter", "#4B8FD8", "metallic", true),
];
const BY_ID = new Map(NAIL_COLOURS.map((c) => [c.id, c]));
export const nailHex = (id: string) => BY_ID.get(id)?.hex ?? "#FFFFFF";
export const nailSwatch = (id: string) => BY_ID.get(id);
