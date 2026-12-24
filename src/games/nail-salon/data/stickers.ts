import { icon, type IconName } from "../../../shared/art/icons";
import type { Mood } from "../../../shared/art/svg";

export const NAIL_STICKERS_MIN = 30;
export interface NailSticker {
  id: string;
  /** SVG markup, 0 0 100 100. */
  art: string;
}
const make = (id: string, name: IconName, colour?: string, mood?: Mood): NailSticker => ({ id, art: icon(name, { colour, mood }) });
const own = (...names: IconName[]) => names.map((name) => make(name, name));

export const NAIL_STICKERS: NailSticker[] = [
  make("rainbow", "rainbow"), make("dumpling", "dumpling"), make("pink-dumpling", "dumpling", "#F6B8CC", "joy"), make("unicorn", "unicorn"), make("pink-unicorn", "unicorn", "#F07FA8", "wink"), make("star", "star"),
  ...own("bow", "heart", "crown", "gem", "butterfly", "cloud", "sparkle", "moon", "sun", "flower", "tulip", "strawberry", "cherry", "cupcake", "icecream", "donut", "lollipop", "candy", "boba", "cat", "bunny", "panda", "chick", "bee", "ladybird", "mushroom", "shell", "starfish", "pearl", "snowflake", "music", "planet", "wand", "balloon"),
];
const BY_ID = new Map(NAIL_STICKERS.map((s) => [s.id, s]));
export const stickerArt = (id: string) => BY_ID.get(id)?.art ?? "";
