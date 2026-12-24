export interface FindTarget {
  itemId: string;
  icon: string;
  count: number;
}
export interface FindObjectInstance {
  instanceId: string;
  itemId: string;
  /** Index into the scene's anchor slots. */
  anchorSlot: number;
  rotation: number;
  scale: number;
  found: boolean;
}
export interface FindScene {
  id: string;
  theme: string;
  background: string;
  anchorSlots: { x: number; y: number }[];
  /** Smaller things for a room that is already full of painted details. */
  itemScale?: number;
  clutterItemIds: string[];
  stage1Targets: FindTarget[];
  bonusPool: FindTarget[];
}
export interface FindSceneState {
  sceneId: string;
  /** Stage 2 is "Bonus +2". */
  stage: 1 | 2;
  scrambleSeed: number;
  /** In drawing order: later objects lie on top of earlier ones. */
  objects: FindObjectInstance[];
  stage1Targets: FindTarget[];
  bonusTargets: FindTarget[];
  completed: boolean;
  timesCompleted: number;
}
