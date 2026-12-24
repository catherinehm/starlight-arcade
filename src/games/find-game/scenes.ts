import { group } from "../../shared/art/svg.ts";
import { backgroundArt, SCENE_BOX } from "./backgrounds";
import { itemArt } from "./items";
import type { FindScene } from "./types";

const files = import.meta.glob<FindScene>("./data/scenes/*.json", { eager: true, import: "default" });
/** In file-name order: 01-nail-salon.json first. */
export const SCENES: FindScene[] = Object.keys(files).sort().map((key) => files[key]);

/** The scene's room with the first things to find, in the "-14 2 128 96" landscape box. */
export function sceneThumb(scene: FindScene): string {
  const things = scene.stage1Targets.slice(0, 2).map((t, i) => group(`translate(${2 + i * 48} 48) scale(.46)`, itemArt(t.itemId))).join("");
  return `<svg x="-14" y="2" width="128" height="96" viewBox="${SCENE_BOX}" preserveAspectRatio="xMidYMid slice">${backgroundArt(scene.background)}</svg>${things}`;
}
