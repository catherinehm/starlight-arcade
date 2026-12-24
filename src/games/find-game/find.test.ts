import { describe, expect, it } from "vitest";
import { ICON_NAMES } from "../../shared/art/icons";
import { BACKGROUNDS } from "./backgrounds";
import { parseItem } from "./items";
import { SCENES } from "./scenes";
import { activeTargets, createState, find, MIN_VISIBLE, remaining, targetAt, visibleShare } from "./scramble";
import type { FindScene, FindSceneState } from "./types";

const SEEDS = Array.from({ length: 12 }, (_, i) => i * 7919 + 1);
const finishStage = (scene: FindScene, state: FindSceneState) => {
  const stage = state.stage;
  while (state.stage === stage && !state.completed) state = find(scene, state, remaining(state)[0].instanceId);
  return state;
};
const share = (scene: FindScene, state: FindSceneState) => remaining(state).map((o) => visibleShare(scene, state.objects, state.objects.indexOf(o)));

describe("scenes", () => {
  it("there are 20, each with its own place", () => {
    expect(SCENES).toHaveLength(20);
    expect(new Set(SCENES.map((s) => s.id)).size).toBe(20);
    expect(new Set(SCENES.map((s) => s.background)).size).toBe(20);
  });
  it.each(SCENES)("$id is well formed and never offers a decoy that looks like a target", (scene) => {
    expect(BACKGROUNDS[scene.background]).toBeDefined();
    expect(scene.anchorSlots.length).toBeGreaterThan(110);
    expect(scene.clutterItemIds.length).toBeGreaterThanOrEqual(18);
    expect(scene.bonusPool.length).toBeGreaterThanOrEqual(3);
    const total = scene.stage1Targets.reduce((n, t) => n + t.count, 0);
    expect(total).toBeGreaterThanOrEqual(8);
    const targets = [...scene.stage1Targets, ...scene.bonusPool].map((t) => t.itemId);
    for (const id of [...targets, ...scene.clutterItemIds]) expect(ICON_NAMES).toContain(parseItem(id).name);
    expect(scene.bonusPool.every((t) => t.count === 1)).toBe(true);
    const near = [["pink", "red"], ["purple", "blue"], ["yellow", "orange"], ["teal", "green"], ["teal", "blue"]];
    for (const target of targets) {
      const t = parseItem(target);
      for (const decoy of scene.clutterItemIds.map(parseItem).filter((d) => d.name === t.name)) {
        // The same thing in the drawing's own colour, or in a colour a child could mistake.
        expect(Boolean(t.colour) === Boolean(decoy.colour) || !t.colour, `${target} and ${decoy.name}`).toBe(true);
        expect(t.colour, `${target} is also a decoy`).not.toBe(decoy.colour);
        expect(near.some((pair) => pair.includes(t.colour ?? "") && pair.includes(decoy.colour ?? "")), `${target} next to ${decoy.colour}`).toBe(false);
      }
    }
    for (const b of scene.bonusPool) expect(scene.clutterItemIds.map((c) => parseItem(c).name), `bonus ${b.itemId}`).not.toContain(parseItem(b.itemId).name);
  });
});

describe("rounds", () => {
  it.each(SCENES)("$id: every picture is dense, and all targets can be seen and tapped", (scene) => {
    for (const seed of SEEDS) {
      let state = createState(scene, seed);
      expect(state.objects.length).toBeGreaterThan(100);
      for (const t of scene.stage1Targets) expect(state.objects.filter((o) => o.itemId === t.itemId)).toHaveLength(t.count);
      expect(new Set(state.objects.map((o) => o.anchorSlot)).size).toBe(state.objects.length);
      expect(Math.min(...share(scene, state))).toBeGreaterThanOrEqual(MIN_VISIBLE);
      const before = new Map(state.objects.map((o) => [o.instanceId, o.anchorSlot]));

      state = finishStage(scene, state);
      expect(state.stage).toBe(2);
      expect(state.completed).toBe(false);
      expect(state.bonusTargets).toHaveLength(2);
      expect(remaining(state)).toHaveLength(2);
      expect(state.objects).toHaveLength(before.size + 2);
      for (const o of state.objects) if (before.has(o.instanceId)) expect(o.anchorSlot).toBe(before.get(o.instanceId));
      expect(Math.min(...share(scene, state))).toBeGreaterThanOrEqual(MIN_VISIBLE);

      state = finishStage(scene, state);
      expect(state.completed).toBe(true);
      expect(state.timesCompleted).toBe(1);
    }
  });
  it("many targets are partly hidden", () => {
    const shares = SCENES.flatMap((scene) => SEEDS.flatMap((seed) => share(scene, createState(scene, seed))));
    const hidden = shares.filter((s) => s < 0.95).length / shares.length;
    expect(hidden).toBeGreaterThan(0.4);
  });
  it("Scramble moves the objects; the same seed gives the same picture", () => {
    for (const scene of SCENES) {
      const at = (seed: number) => createState(scene, seed).objects.filter((o) => scene.stage1Targets.some((t) => t.itemId === o.itemId)).map((o) => o.anchorSlot).sort((a, b) => a - b);
      expect(at(1)).toEqual(at(1));
      const moved = at(2).filter((slot) => !at(1).includes(slot)).length;
      expect(moved).toBeGreaterThan(at(1).length / 2);
    }
  });
  it("a tap finds only what is being looked for", () => {
    const scene = SCENES[0];
    const state = createState(scene, 5);
    const wanted = remaining(state)[0];
    const { x, y } = scene.anchorSlots[wanted.anchorSlot];
    expect(targetAt(scene, state, x + 6, y - 6)?.itemId).toBe(wanted.itemId);
    const ids = activeTargets(state).map((t) => t.itemId);
    for (let tx = 0; tx < 1080; tx += 40) for (let ty = 0; ty < 620; ty += 40) {
      const hit = targetAt(scene, state, tx, ty);
      if (hit) expect(ids).toContain(hit.itemId);
    }
  });
});
