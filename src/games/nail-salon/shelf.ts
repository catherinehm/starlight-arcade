import { newId, putItem } from "../../shared/storage/storage";
import type { NailDesign, NailSet } from "./hand";

export async function saveDesign(nails: NailSet, editing?: { id: string; createdAt: string }): Promise<NailDesign> {
  const design: NailDesign = { id: editing?.id ?? newId(), createdAt: editing?.createdAt ?? new Date().toISOString(), nails, thumbnailDataUrl: "" };
  await putItem("nail-designs", design);
  return design;
}
