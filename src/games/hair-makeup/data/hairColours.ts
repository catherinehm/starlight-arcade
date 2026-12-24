import type { ColourFamily, ColourSwatch } from "../../../shared/types";

export const HAIR_PALETTE_MIN = 30;
const s = (id: string, hex: string, family: ColourFamily): ColourSwatch => ({ id, hex, family });

export const HAIR_COLOURS: ColourSwatch[] = [
  s("cotton-candy", "#F9B9D4", "pastel"), s("soft-lilac", "#CDBDF2", "pastel"), s("baby-blue", "#A6D5F5", "pastel"), s("mint", "#A6EBCF", "pastel"), s("aqua", "#8FE3DC", "pastel"), s("peach", "#FFC7A6", "pastel"), s("lemon", "#FFF0A3", "pastel"),
  s("platinum", "#F5EDDD", "light"), s("honey-blonde", "#F0CC7E", "light"), s("strawberry-blonde", "#F0AE7E", "light"), s("silver", "#CDD5E0", "light"), s("snow", "#FFFFFF", "light"), s("caramel", "#D09A5F", "light"),
  s("jet-black", "#22222A", "dark"), s("espresso", "#4A2F27", "dark"), s("chestnut", "#7B4A33", "dark"), s("midnight-blue", "#22305F", "dark"), s("deep-plum", "#55224F", "dark"), s("forest", "#22513F", "dark"), s("burgundy", "#6E1F35", "dark"),
  s("ruby-red", "#D42A45", "bold"), s("copper", "#D9662B", "bold"), s("sunflower", "#FFC629", "bold"), s("emerald", "#1BA36B", "bold"), s("teal", "#22AFA6", "bold"), s("royal-blue", "#3767E3", "bold"), s("violet", "#8650DB", "bold"), s("hot-pink", "#F04796", "bold"),
  s("neon-pink", "#FF38C7", "neon"), s("neon-cyan", "#2BEAFB", "neon"), s("neon-lime", "#B4FB3C", "neon"), s("neon-orange", "#FF7A1F", "neon"), s("neon-violet", "#B23CFF", "neon"), s("neon-yellow", "#F4FF3A", "neon"),
  s("rose-gold", "#E3A093", "metallic"), s("golden", "#E0B03A", "metallic"),
];
const BY_ID = new Map(HAIR_COLOURS.map((c) => [c.id, c]));
export const hairHex = (id: string) => BY_ID.get(id)?.hex ?? "#7B4A33";
