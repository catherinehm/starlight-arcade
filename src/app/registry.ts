import { lazy } from "react";
import { icon } from "../shared/art/icons";
import { group, INK, line, rect } from "../shared/art/svg";
import type { GameDef } from "../shared/types";
import { TILE_ART } from "./tileArt";

/** A hung picture, so My House never looks like the Home button. */
const FRAMED = `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${line("M22 30L50 6L78 30")}${rect(4, 28, 92, 68, 8, "#FFD66B")}${rect(15, 39, 70, 46, 3, "#DDF1FB")}</g>${group("translate(28 40) scale(.44)", icon("unicorn"))}`;

/** Find Game cards painted for the approved picture menu. */
const SCENE_PICTURES: Record<string, string> = { "nail-salon": "card-nails", "dumpling-kitchen": "card-dumplings", "unicorn-meadow": "card-unicorn", "fashion-store": "card-fashion" };

/** The seven mini games, in Home Screen order: four on top, three below. */
export const GAMES: GameDef[] = [
  { id: "memory-cards", title: "Memory Cards", colour: "#9FD3F2", tileArt: TILE_ART["memory-cards"],
    component: lazy(() => import("../games/memory-cards/MemoryCards")),
    landing: async () => {
      const { MEMORY_LEVELS, cardArt } = await import("../games/memory-cards/levels");
      const pair = (a: string, b: string) => group("translate(-30 12) scale(.72)", cardArt(a).image) + group("translate(58 12) scale(.72)", cardArt(b).image);
      return { sequential: true, levels: MEMORY_LEVELS.map((l) => ({ id: String(l.level), label: `Level ${l.level}, ${l.theme}`, art: pair(l.cardSet[0], l.cardSet[1]) })) };
    },
  },
  { id: "nail-salon", title: "Nail Salon", colour: "#C3B6EE", tileArt: TILE_ART["nail-salon"], component: lazy(() => import("../games/nail-salon/NailSalon")) },
  { id: "hair-makeup", title: "Hair & Makeup", colour: "#FBE3B0", tileArt: TILE_ART["hair-makeup"], component: lazy(() => import("../games/hair-makeup/HairMakeup")) },
  { id: "paint-by-numbers", title: "Paint by Numbers", colour: "#A9E8C5", tileArt: TILE_ART["paint-by-numbers"],
    component: lazy(() => import("../games/paint-by-numbers/PaintByNumbers")),
    landing: async () => {
      const { NUMBERED, thumbArt } = await import("../games/paint-by-numbers/pictures");
      return {
        sequential: false,
        levels: NUMBERED.map((p) => ({ id: p.id, label: p.title, art: thumbArt(p.id), wide: true })),
        extras: [{ id: "free", label: "Blank Canvas", art: icon("makeupbrush") }, { id: "house", label: "My House", art: FRAMED }],
      };
    },
  },
  { id: "unicorn-flying", title: "Unicorn Flying", colour: "#9FD3F2", tileArt: TILE_ART["unicorn-flying"],
    component: lazy(() => import("../games/unicorn-flying/UnicornFlying")),
    landing: async () => {
      const { UNICORN_LEVELS } = await import("../games/unicorn-flying/levels");
      const { pegasus } = await import("../shared/art/pegasus");
      const looks = [{}, { mane: "#F07FA8", mane2: "#FFD66B", wing: "#8FE3DC" }, { mane: "#5FC9C3", mane2: "#F6B8CC", wing: "#FFD66B" }];
      return { sequential: true, levels: UNICORN_LEVELS.map((l, i) => ({ id: String(l.level), label: `Level ${l.level}, ${l.theme}`, art: group("translate(-32 -6) scale(.82)", pegasus(looks[i])) })) };
    },
  },
  { id: "maths", title: "Maths", colour: "#C3B6EE", tileArt: TILE_ART.maths, component: lazy(() => import("../games/maths/MathsGame")) },
  { id: "find-game", title: "Find Game", colour: "#8FE3DC", tileArt: TILE_ART["find-game"],
    component: lazy(() => import("../games/find-game/FindGame")),
    landing: async () => {
      const { SCENES, sceneThumb } = await import("../games/find-game/scenes");
      return { sequential: false, levels: SCENES.map((s) => ({ id: s.id, label: s.theme, art: sceneThumb(s), wide: true, picture: SCENE_PICTURES[s.id] })) };
    },
  },
];
export const gameById = (id: string) => GAMES.find((game) => game.id === id);
