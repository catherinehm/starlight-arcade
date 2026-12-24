import { svgDataUrl, svgDoc } from "../../shared/art/icons";
import { newId, putItem } from "../../shared/storage/storage";
import { CHARACTER_VIEWBOX, characterMarkup, type HairMakeupLook, type Look } from "./character";

export const lookImage = (look: Look) => svgDataUrl(svgDoc(characterMarkup(look, "t"), CHARACTER_VIEWBOX, 'width="560" height="680"'));

export async function saveLook(look: Look, editing?: { id: string; createdAt: string }): Promise<HairMakeupLook> {
  const saved: HairMakeupLook = { ...look, id: editing?.id ?? newId(), createdAt: editing?.createdAt ?? new Date().toISOString(), thumbnailDataUrl: lookImage(look) };
  await putItem("looks", saved);
  return saved;
}
