import type { ColourFamily, ColourSwatch } from "../../../shared/types";

export const HAIR_PALETTE_MIN = 30;
const s = (id: string, hex: string, family: ColourFamily): ColourSwatch => ({ id, hex, family });

/** The first 24 are the approved palette, row by row. More follow when it is scrolled. */
export const HAIR_COLOURS: ColourSwatch[] = [
  s("cream", "#FDF7E7", "light"), s("honey-blonde", "#E4C49E", "light"), s("caramel", "#BB8E6D", "light"), s("espresso", "#53392A", "dark"), s("charcoal", "#47464B", "dark"), s("jet-black", "#1F1E23", "dark"),
  s("rosewood", "#C87C88", "bold"), s("coral-pink", "#F88A93", "bold"), s("hot-pink", "#F074A6", "bold"), s("orchid", "#C252A6", "bold"), s("violet", "#8B51B8", "bold"), s("deep-purple", "#4E2A84", "dark"),
  s("royal-blue", "#3879D3", "bold"), s("sky-blue", "#45C4E4", "bold"), s("teal", "#14AAA8", "bold"), s("leaf-green", "#5ABA70", "bold"), s("lime", "#BBD45C", "bold"), s("sunflower", "#FFD457", "bold"),
  s("peach", "#FAC7A8", "pastel"), s("soft-lilac", "#C8A8E7", "pastel"), s("aqua", "#87E2DB", "pastel"), s("mint", "#AAE8BF", "pastel"), s("cotton-candy", "#FCB6D2", "pastel"), s("bubblegum", "#F774AA", "pastel"),
  s("ocean-teal", "#3FA9AD", "bold"), s("orchid-pink", "#EE84C6", "bold"), s("lavender", "#A184D6", "bold"), s("rose-pink", "#EF7FA6", "bold"), s("midnight-blue", "#26346A", "dark"), s("snow", "#FFFFFF", "light"),
  s("silver", "#C9D1DC", "light"), s("chestnut", "#7B4A33", "dark"), s("burgundy", "#6E1F35", "dark"), s("ruby-red", "#D42A45", "bold"), s("copper", "#D9662B", "bold"), s("emerald", "#1B9A68", "bold"),
  s("neon-pink", "#FF38C7", "neon"), s("neon-cyan", "#2BEAFB", "neon"), s("neon-lime", "#B4FB3C", "neon"), s("neon-orange", "#FF7A1F", "neon"), s("neon-violet", "#B23CFF", "neon"), s("neon-yellow", "#F4FF3A", "neon"),
];
const BY_ID = new Map(HAIR_COLOURS.map((c) => [c.id, c]));
export const hairHex = (id: string) => BY_ID.get(id)?.hex ?? "#3FA9AD";
