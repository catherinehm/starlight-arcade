import { svgDataUrl, svgDoc } from "../../shared/art/icons";
import { newId, putItem } from "../../shared/storage/storage";
import { HAND_VIEWBOX, handPicture, type NailDesign, type NailSet } from "./hand";

export const handImage = (nails: NailSet) => svgDataUrl(svgDoc(handPicture(nails, "t"), HAND_VIEWBOX, 'width="580" height="606"'));

export async function saveDesign(nails: NailSet, editing?: { id: string; createdAt: string }): Promise<NailDesign> {
  const design: NailDesign = { id: editing?.id ?? newId(), createdAt: editing?.createdAt ?? new Date().toISOString(), nails, thumbnailDataUrl: handImage(nails) };
  await putItem("nail-designs", design);
  return design;
}
