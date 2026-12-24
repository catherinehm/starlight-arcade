import { icon, type IconName } from "../../shared/art/icons";
import { group, type Mood } from "../../shared/art/svg";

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
  allowedErrors: number;
  isMega: boolean;
  cardSet: string[];
  shuffleOnStart: true;
}

const ART = new Map<string, MemoryCardArt>();
function add(theme: string, name: IconName, colour?: string, mood?: Mood, hat?: IconName, hatColour?: string): string {
  const id = [name, colour, mood, hat].filter(Boolean).join("|");
  if (!ART.has(id)) {
    const body = icon(name, { colour, mood });
    const image = hat ? group("translate(0 12) scale(0.88) translate(7 2)", body) + group(`translate(${name === "unicorn" ? "80 26" : "50 17"}) scale(0.34) translate(-50 -50)`, icon(hat, { colour: hatColour })) : body;
    ART.set(id, { id, theme, image, distinctKey: `${name}/${hat ?? "plain"}/${colour ?? "own"}` });
  }
  return id;
}
export const cardArt = (id: string): MemoryCardArt => ART.get(id)!;

// Every character differs in colour, topping and expression at once.
const DUMPLINGS = [
  add("dumplings", "dumpling", "#F6B8CC", "happy", "cherry"),
  add("dumplings", "dumpling", "#8FE3DC", "sleepy", "leaf"),
  add("dumplings", "dumpling", "#FFD66B", "joy", "crown", "#F07FA8"),
  add("dumplings", "dumpling", "#C3B6EE", "wow", "star"),
  add("dumplings", "dumpling", "#FFF8EE", "cheeky", "bow", "#EE6B7B"),
];
const UNICORNS = [
  add("unicorns", "unicorn", "#F07FA8", "happy"),
  add("unicorns", "unicorn", "#5FC9C3", "joy", "flower", "#FFFFFF"),
  add("unicorns", "unicorn", "#FFB26B", "sleepy", "heart"),
  add("unicorns", "unicorn", "#7A5FC4", "wow", "butterfly", "#9FD3F2"),
];
const many = (theme: string, names: IconName[]) => names.map((name) => add(theme, name));

const LEVELS: [theme: string, columns: number, rows: number, allowedErrors: number, cardSet: string[]][] = [
  ["Squishy Dumplings", 3, 2, 6, DUMPLINGS.slice(0, 3)],
  ["Unicorn Friends", 4, 2, 7, UNICORNS],
  ["Dumplings and Unicorns", 4, 3, 8, [...DUMPLINGS.slice(2), ...UNICORNS.slice(0, 3)]],
  ["Baby Animals", 4, 4, 9, many("animals", ["cat", "bunny", "bear", "panda", "fox", "chick", "penguin", "whale"])],
  ["Beauty Salon", 5, 4, 10, many("salon", ["polish", "nailfile", "lipstick", "makeupbrush", "comb", "mirror", "perfume", "hairdryer", "scissors", "bow"])],
  ["Secret Garden", 6, 4, 11, many("garden", ["flower", "tulip", "butterfly", "mushroom", "cactus", "leaf", "ladybird", "bee", "strawberry", "cherry", "sun", "rainbow"])],
  ["Fashion Store", 6, 5, 12, many("fashion", ["dress", "tshirt", "shoe", "handbag", "hat", "sunglasses", "ring", "necklace", "crown", "bow", "gem", "umbrella", "sock", "perfume", "lipstick"])],
  ["Sweet Cafe", 6, 6, 13, many("cafe", ["cupcake", "icecream", "donut", "macaron", "cookie", "boba", "milk", "toast", "teacup", "butter", "lollipop", "candy", "cake", "pancakes", "sushi", "popcorn", "strawberry", "dumpling"])],
  ["Starry Magic", 7, 6, 14, many("magic", ["moon", "star", "planet", "rocket", "ufo", "cloud", "sparkle", "rainbow", "wand", "crown", "gem", "unicorn", "kite", "balloon", "snowflake", "raindrop", "sun", "lantern", "key", "heart", "butterfly"])],
  ["Party Time", 10, 5, 15, many("party", ["gift", "balloon", "cake", "cupcake", "crown", "popcorn", "ticket", "clapper", "camera", "headphones", "music", "teddy", "book", "pencil", "wand", "lollipop", "candy", "dress", "shoe", "sunglasses", "kite", "lantern", "donut", "boba", "starfish"])],
  [
    "Mega Mix",
    10,
    8,
    30,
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

/** Three stars for a tidy round, always at least one for finishing. */
export function starsFor(errors: number, allowed: number): number {
  return errors <= allowed * 0.4 ? 3 : errors <= allowed * 0.75 ? 2 : 1;
}
