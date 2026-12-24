import { listItems, newId, putItem } from "../../shared/storage/storage";
import type { ColourSwatch } from "../../shared/types";
import INDEX from "./data/index.json";

export interface PaintRegion {
  id: number;
  colourNumber: number;
  path: string;
  /** Where the number sits: x, y and the free radius around it. */
  label: [x: number, y: number, radius: number];
}
export interface PaintPicture {
  id: string;
  title: string;
  theme: string;
  viewBox: string;
  regions: PaintRegion[];
  palette: { number: number; hex: string }[];
  isBlankCanvas: boolean;
  /** Fills the whole screen, over the painted meadow. */
  bleed?: boolean;
  /** Pre-painted slivers below, and faces and outlines above, the paintable regions. */
  under: string;
  details: string;
}
/** The soft violet line around every shape. */
export const LINE = "#6D5C9A";
export interface HouseSlot { room: number; wall: number; slot: number }
export interface SavedPainting {
  id: string;
  pictureId: string;
  kind: "numbered" | "free";
  fills: Record<number, string>;
  freeStrokesDataUrl?: string;
  completedAt: string;
  houseSlot?: HouseSlot;
  /** The finished picture, ready to hang. */
  imageDataUrl: string;
}

const files = import.meta.glob<PaintPicture>("./data/pictures/*.json", { import: "default" });
export const NUMBERED = INDEX.filter((p) => !p.blank);
export const BLANK = INDEX.filter((p) => p.blank);
export const loadPicture = (id: string): Promise<PaintPicture> | undefined => files[`./data/pictures/${id}.json`]?.();
export const thumbArt = (id: string) => `<image href="${import.meta.env.BASE_URL}assets/games/paint-by-numbers/${id}.jpg" x="-14" y="2" width="128" height="96"/>`;

export const WALLS_PER_ROOM = 2;
export const SLOTS_PER_WALL = 2;
export const slotFor = (n: number): HouseSlot => ({ room: Math.floor(n / 4), wall: Math.floor((n % 4) / SLOTS_PER_WALL), slot: n % SLOTS_PER_WALL });
export const slotIndex = (s: HouseSlot) => s.room * WALLS_PER_ROOM * SLOTS_PER_WALL + s.wall * SLOTS_PER_WALL + s.slot;

export async function savePainting(painting: Omit<SavedPainting, "id" | "completedAt" | "houseSlot">): Promise<SavedPainting> {
  const saved: SavedPainting = { ...painting, id: painting.kind === "numbered" ? `numbered-${painting.pictureId}` : newId(), completedAt: new Date().toISOString() };
  if (painting.kind === "free") {
    const taken = new Set((await listItems<SavedPainting>("paintings")).flatMap((p) => (p.houseSlot ? [slotIndex(p.houseSlot)] : [])));
    let n = 0;
    while (taken.has(n)) n++;
    saved.houseSlot = slotFor(n);
  }
  await putItem("paintings", saved);
  return saved;
}

const s = (id: string, hex: string, family: ColourSwatch["family"]): ColourSwatch => ({ id, hex, family });
export const PAINTS: ColourSwatch[] = [
  s("pink", "#F6B8CC", "pastel"), s("lavender", "#C3B6EE", "pastel"), s("sky", "#9FD3F2", "pastel"), s("aqua", "#8FE3DC", "pastel"), s("mint", "#A9E8C5", "pastel"), s("lemon", "#FFEFA0", "pastel"), s("peach", "#FFCBA8", "pastel"),
  s("white", "#FFFFFF", "light"), s("cream", "#FFF3DC", "light"), s("sand", "#F0D0A8", "light"), s("tan", "#D9A06B", "light"), s("grey", "#C9D3E3", "light"),
  s("red", "#E03350", "bold"), s("coral", "#FF7657", "bold"), s("orange", "#FF9A2E", "bold"), s("yellow", "#FFD02E", "bold"), s("green", "#2EAF6B", "bold"), s("teal", "#22AFA6", "bold"), s("blue", "#3767E3", "bold"), s("purple", "#8650DB", "bold"), s("hot pink", "#F04796", "bold"),
  s("neon pink", "#FF38C7", "neon"), s("neon green", "#B4FB3C", "neon"), s("neon blue", "#2BEAFB", "neon"), s("brown", "#7B4A33", "dark"), s("navy", "#22305F", "dark"), s("plum", "#55224F", "dark"), s("black", "#22222A", "dark"),
];
