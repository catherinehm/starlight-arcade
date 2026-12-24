import type { HairZone } from "./hairstyles";

export interface CharacterFace {
  id: string;
  label: string;
  /** Left out for the skin exactly as painted. */
  skinTone?: string;
  eyeColour: string;
  /** Hair the character starts with. */
  hair: Record<HairZone, string>;
  hairstyleId: string;
  glasses?: boolean;
  /** Her portrait cut from the approved picture; the others are drawn. */
  portrait?: string;
}
const all = (id: string, more: Partial<Record<HairZone, string>> = {}): Record<HairZone, string> => ({ base: id, bangs: id, streaks: id, tips: id, underlayer: id, ...more });

/** The first four are the girls in the approved picture. */
export const FACES: CharacterFace[] = [
  { id: "hana", label: "Hana", eyeColour: "#6A3FA0", hair: all("ocean-teal", { streaks: "orchid-pink", tips: "lavender" }), hairstyleId: "long-waves", portrait: "chip-hana" },
  { id: "yuki", label: "Yuki", skinTone: "#FFD9BC", eyeColour: "#7650C0", hair: all("soft-lilac"), hairstyleId: "long-waves", portrait: "chip-yuki" },
  { id: "mika", label: "Mika", skinTone: "#FFD2B0", eyeColour: "#A0407C", hair: all("rose-pink"), hairstyleId: "long-waves", portrait: "chip-mika" },
  { id: "sora", label: "Sora", skinTone: "#F9C79E", eyeColour: "#5B4AA8", hair: all("midnight-blue"), hairstyleId: "long-waves", glasses: true, portrait: "chip-sora" },
  { id: "amara", label: "Amara", skinTone: "#B9794F", eyeColour: "#7A4424", hair: all("espresso", { streaks: "caramel" }), hairstyleId: "curly-cloud" },
  { id: "zuri", label: "Zuri", skinTone: "#8A5638", eyeColour: "#5A3A8F", hair: all("jet-black", { streaks: "violet" }), hairstyleId: "space-buns" },
];
export const faceById = (id: string) => FACES.find((f) => f.id === id) ?? FACES[0];
