import { type Rng, seeded, shuffled } from "../../shared/random";
import type { FindObjectInstance, FindScene, FindSceneState, FindTarget } from "./types";

/** Drawn size of an object at scale 1, in scene units (the scene is 1080 wide). */
export const OBJECT_SIZE = 66;
/** How far from an object's middle a finger still counts. */
export const TAP_RADIUS = 42;
/** At least this much of every target can always be seen. */
export const MIN_VISIBLE = 0.5;
/** Slots kept empty for the bonus objects. */
const SPARE_SLOTS = 6;

const isTarget = (targets: FindTarget[], itemId: string) => targets.some((t) => t.itemId === itemId);
export const activeTargets = (state: FindSceneState) => (state.stage === 1 ? state.stage1Targets : state.bonusTargets);

/** How much of the object at `index` is not covered by objects drawn after it, from 0 to 1. */
export function visibleShare(scene: FindScene, objects: FindObjectInstance[], index: number): number {
  const me = objects[index];
  const at = scene.anchorSlots[me.anchorSlot];
  const radius = (o: FindObjectInstance) => OBJECT_SIZE * 0.42 * o.scale;
  const over = objects.slice(index + 1).filter((o) => !o.found).map((o) => ({ ...scene.anchorSlots[o.anchorSlot], r: radius(o) })).filter((o) => Math.hypot(o.x - at.x, o.y - at.y) < o.r + radius(me));
  let seen = 0;
  const points = 60;
  for (let i = 0; i < points; i++) {
    const r = radius(me) * Math.sqrt((i + 0.5) / points);
    const [x, y] = [at.x + r * Math.cos(i * 2.39996), at.y + r * Math.sin(i * 2.39996)];
    if (!over.some((o) => Math.hypot(o.x - x, o.y - y) < o.r)) seen++;
  }
  return seen / points;
}

/** Things lower in the picture lie in front. Any target buried too deeply is lifted, one covering object at a time. */
function arrange(scene: FindScene, objects: FindObjectInstance[], targets: FindTarget[], rng: Rng): FindObjectInstance[] {
  const depth = new Map(objects.map((o) => [o, scene.anchorSlots[o.anchorSlot].y + rng() * 50]));
  const order = [...objects].sort((a, b) => depth.get(a)! - depth.get(b)!);
  const wanted = order.filter((o) => isTarget(targets, o.itemId));
  // Lifting one target can cover another, so go round until all of them can be seen.
  for (let pass = 0; pass < 6 && wanted.map((o) => lift(scene, order, o)).some(Boolean); pass++);
  return order;
}
/** Moves an object forward until enough of it shows. Says whether it had to move. */
function lift(scene: FindScene, order: FindObjectInstance[], object: FindObjectInstance): boolean {
  let index = order.indexOf(object);
  const from = index;
  while (index < order.length - 1 && visibleShare(scene, order, index) < MIN_VISIBLE + 0.1) {
    [order[index], order[index + 1]] = [order[index + 1], order[index]];
    index++;
  }
  return index > from;
}

const instance = (itemId: string, anchorSlot: number, n: string, rng: Rng, size = 1): FindObjectInstance => ({
  instanceId: n,
  itemId,
  anchorSlot,
  rotation: Math.round((rng() * 2 - 1) * 38),
  scale: Math.round((0.86 + rng() * 0.26) * size * 100) / 100,
  found: false,
});

/** Builds a fresh round. The same seed always gives the same picture. */
export function createState(scene: FindScene, seed: number, timesCompleted = 0): FindSceneState {
  const rng = seeded(seed);
  const slots = shuffled(scene.anchorSlots.map((_, i) => i), rng);
  const wanted = scene.stage1Targets.flatMap((t) => Array.from({ length: t.count }, () => t.itemId));
  const clutterCount = slots.length - SPARE_SLOTS - wanted.length;
  const clutter: string[] = [];
  while (clutter.length < clutterCount) clutter.push(...shuffled(scene.clutterItemIds, rng));
  const objects = [...wanted, ...clutter.slice(0, clutterCount)].map((itemId, i) => instance(itemId, slots[i], `o${i}`, rng, scene.itemScale));
  return { sceneId: scene.id, stage: 1, scrambleSeed: seed, objects: arrange(scene, objects, scene.stage1Targets, rng), stage1Targets: scene.stage1Targets, bonusTargets: [], completed: false, timesCompleted };
}

/** The unfound target under (or very near) a tap. */
export function targetAt(scene: FindScene, state: FindSceneState, x: number, y: number): FindObjectInstance | undefined {
  let best: FindObjectInstance | undefined;
  let bestDistance = TAP_RADIUS;
  for (const o of state.objects) {
    if (o.found || !isTarget(activeTargets(state), o.itemId)) continue;
    const at = scene.anchorSlots[o.anchorSlot];
    const distance = Math.hypot(at.x - x, at.y - y);
    if (distance < bestDistance) [best, bestDistance] = [o, distance];
  }
  return best;
}
export const foundCount = (state: FindSceneState, itemId: string) => state.objects.filter((o) => o.itemId === itemId && o.found).length;
export const remaining = (state: FindSceneState) => state.objects.filter((o) => !o.found && isTarget(activeTargets(state), o.itemId));

/** Marks an object found. Finishing stage 1 adds the two bonus objects; finishing those completes the scene. */
export function find(scene: FindScene, state: FindSceneState, instanceId: string): FindSceneState {
  const objects = state.objects.map((o) => (o.instanceId === instanceId ? { ...o, found: true } : o));
  const next = { ...state, objects };
  if (remaining(next).length) return next;
  if (state.stage === 2) return { ...next, completed: true, timesCompleted: state.timesCompleted + 1 };

  const rng = seeded(state.scrambleSeed ^ 0x5eed);
  const bonusTargets = shuffled(scene.bonusPool, rng).slice(0, 2);
  const used = new Set(objects.map((o) => o.anchorSlot));
  const free = shuffled(scene.anchorSlots.map((_, i) => i).filter((i) => !used.has(i)), rng);
  const added = bonusTargets.map((t, i) => instance(t.itemId, free[i], `bonus${i}`, rng, scene.itemScale));
  // Nothing already in the picture moves: each bonus object slips in at its own depth.
  for (const o of added) {
    const y = scene.anchorSlots[o.anchorSlot].y;
    const at = objects.findIndex((other) => scene.anchorSlots[other.anchorSlot].y > y + 10);
    objects.splice(at < 0 ? objects.length : at, 0, o);
    lift(scene, objects, o);
  }
  return { ...next, objects, stage: 2, bonusTargets };
}
