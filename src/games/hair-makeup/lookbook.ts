import { newId, putItem } from "../../shared/storage/storage";
import type { HairMakeupLook, Look } from "./character";

export async function saveLook(look: Look, editing?: { id: string; createdAt: string }): Promise<HairMakeupLook> {
  const saved: HairMakeupLook = { ...look, id: editing?.id ?? newId(), createdAt: editing?.createdAt ?? new Date().toISOString(), thumbnailDataUrl: "" };
  await putItem("looks", saved);
  return saved;
}
