import type { ComponentType, LazyExoticComponent } from "react";

export type GameId = "memory-cards" | "nail-salon" | "hair-makeup" | "paint-by-numbers" | "unicorn-flying" | "maths" | "find-game";

export interface AppSettings {
  musicOn: boolean;
  sfxOn: boolean;
  saveVersion: number;
}

export interface GameProgress {
  gameId: GameId;
  completedIds: string[];
  stars: Record<string, number>;
  unlockedUpTo: number;
}

// ---------- Shared salon drawer ----------
export type DrawerId = "colours" | "patterns" | "stickers" | "shapes" | "face" | "hair-style" | "hair-colour" | "eyes" | "cheeks" | "lips" | "accessories" | null;
export type ColourFamily = "pastel" | "light" | "dark" | "bold" | "neon" | "metallic";
export interface ColourSwatch {
  id: string;
  hex: string;
  family: ColourFamily;
  glitter?: boolean;
}
export interface StickerPlacement {
  stickerId: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

// ---------- Game registration ----------
export interface GameProps {
  /** Level, scene or picture id. Undefined for games without a landing page. */
  levelId?: string;
  goHome: () => void;
  /** Leave to the landing page (or Home when the game has none). */
  exit: () => void;
  /** Record a finished level with 1-3 stars. Does not navigate. */
  complete: (stars: number) => void;
}

export interface LevelCard {
  id: string;
  label: string;
  /** SVG markup in a 0 0 100 100 box. */
  art: string;
  /** Picture fills the card, for landscape scenes. */
  wide?: boolean;
  /** A piece of the approved artwork to show instead of `art`. */
  picture?: string;
}

export interface LandingConfig {
  levels: LevelCard[];
  /** true: each card opens after the one before it is done. */
  sequential: boolean;
  /** Extra buttons, such as My House. `id` is opened like a level. */
  extras?: LevelCard[];
}

export interface GameDef {
  id: GameId;
  title: string;
  colour: string;
  /** SVG markup in a 0 0 200 150 box. */
  tileArt: string;
  landing?: () => Promise<LandingConfig>;
  component?: LazyExoticComponent<ComponentType<GameProps>>;
}
