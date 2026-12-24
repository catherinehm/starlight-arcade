import { designUrl } from "../../shared/art/design";
import { icon, type IconName } from "../../shared/art/icons";

export interface MemoryCardArt {
  id: string;
  theme: string;
  /** SVG markup, 0 0 100 100. */
  image: string;
  distinctKey: string;
}
export interface MemoryLevelConfig {
  level: number;
  theme: string;
  cardCount: number;
  columns: number;
  rows: number;
  /** null: no limit, so the bigger levels can never be lost. */
  allowedErrors: number | null;
  isMega: boolean;
  cardSet: string[];
  shuffleOnStart: true;
}

const ART = new Map<string, MemoryCardArt>();
function add(theme: string, name: IconName): string {
  if (!ART.has(name)) ART.set(name, { id: name, theme, image: icon(name), distinctKey: name });
  return name;
}
export const cardArt = (id: string): MemoryCardArt => ART.get(id)!;

/** A squishy friend cut from the approved picture. The word before the bar is read aloud. */
function friend(theme: string, name: string, art: string): string {
  const id = `${name}|${art}`;
  ART.set(id, { id, theme, image: `<image href="${designUrl(art)}" x="-2" y="-2" width="104" height="104"/>`, distinctKey: art });
  return id;
}
const DUMPLINGS = [friend("dumplings", "bow dumpling", "d-pink"), friend("dumplings", "sprinkle dumpling", "d-teal"), friend("dumplings", "star dumpling", "d-purple"), friend("dumplings", "heart dumpling", "d-mint"), friend("dumplings", "peach dumpling", "d-yellow")];
const UNICORNS = [friend("unicorns", "blue unicorn", "u-blue"), friend("unicorns", "flower unicorn", "u-pink"), friend("unicorns", "mint unicorn", "u-mint"), friend("unicorns", "rosy unicorn", "u-peach")];
const many = (theme: string, names: IconName[]) => names.map((name) => add(theme, name));

const LEVELS: [theme: string, columns: number, rows: number, allowedErrors: number | null, cardSet: string[]][] = [
  ["Squishy Dumplings", 3, 2, 6, DUMPLINGS.slice(0, 3)],
  ["Unicorn Friends", 4, 2, 7, UNICORNS],
  ["Dumplings and Unicorns", 4, 3, 8, [...DUMPLINGS.slice(2), ...UNICORNS.slice(0, 3)]],
  ["Baby Animals", 4, 4, null, many("animals", ["cat", "bunny", "bear", "panda", "fox", "chick", "penguin", "whale"])],
  ["Beauty Salon", 5, 4, null, many("salon", ["polish", "nailfile", "lipstick", "makeupbrush", "comb", "mirror", "perfume", "hairdryer", "scissors", "bow"])],
  ["Secret Garden", 6, 4, null, many("garden", ["flower", "tulip", "butterfly", "mushroom", "cactus", "leaf", "ladybird", "bee", "strawberry", "cherry", "sun", "rainbow"])],
  ["Fashion Store", 6, 5, null, many("fashion", ["dress", "tshirt", "shoe", "handbag", "hat", "sunglasses", "ring", "necklace", "crown", "bow", "gem", "umbrella", "sock", "perfume", "lipstick"])],
  ["Sweet Cafe", 6, 6, null, many("cafe", ["cupcake", "icecream", "donut", "macaron", "cookie", "boba", "milk", "toast", "teacup", "butter", "lollipop", "candy", "cake", "pancakes", "sushi", "popcorn", "strawberry", "dumpling"])],
  ["Starry Magic", 7, 6, null, many("magic", ["moon", "star", "planet", "rocket", "ufo", "cloud", "sparkle", "rainbow", "wand", "crown", "gem", "unicorn", "kite", "balloon", "snowflake", "raindrop", "sun", "lantern", "key", "heart", "butterfly"])],
  ["Party Time", 10, 5, null, many("party", ["gift", "balloon", "cake", "cupcake", "crown", "popcorn", "ticket", "clapper", "camera", "headphones", "music", "teddy", "book", "pencil", "wand", "lollipop", "candy", "dress", "shoe", "sunglasses", "kite", "lantern", "donut", "boba", "starfish"])],
  [
    "Mega Mix",
    10,
    8,
    null,
    [
      DUMPLINGS[0], DUMPLINGS[1], UNICORNS[1], UNICORNS[2],
      ...many("mega", ["cat", "bunny", "panda", "fox", "chick", "penguin", "whale", "octopus", "bee", "ladybird", "rainbow", "moon", "rocket", "snowflake", "flower", "cactus", "mushroom", "strawberry", "icecream", "donut", "boba", "toast", "sushi", "popcorn", "polish", "hairdryer", "comb", "scissors", "handbag", "umbrella", "sock", "clapper", "headphones", "gift", "shell", "fish"]),
    ],
  ],
];

export const MEMORY_LEVELS: MemoryLevelConfig[] = LEVELS.map(([theme, columns, rows, allowedErrors, cardSet], i) => ({
  level: i + 1,
  theme,
  cardCount: columns * rows,
  columns,
  rows,
  allowedErrors,
  isMega: i === 10,
  cardSet,
  shuffleOnStart: true,
}));

/** Three stars for a tidy round, always at least one for finishing. Without a limit it depends on the number of pairs. */
export function starsFor(errors: number, limit: number | null, pairs = 0): number {
  const allowed = limit ?? pairs * 2.5;
  return errors <= allowed * 0.4 ? 3 : errors <= allowed * 0.75 ? 2 : 1;
}
