import { beforeEach, describe, expect, it, vi } from "vitest";
import { listItems, loadProgress, loadSettings, putItem, saveProgress, saveSettings, withCompletion } from "./storage";

beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  });
});

describe("storage", () => {
  it("defaults to music and effects on, and remembers changes", () => {
    expect(loadSettings()).toMatchObject({ musicOn: true, sfxOn: true });
    saveSettings({ ...loadSettings(), musicOn: false });
    expect(loadSettings()).toMatchObject({ musicOn: false, sfxOn: true });
  });
  it("unlocks the next level and never lowers stars", () => {
    let p = withCompletion(loadProgress("memory-cards"), "1", 0, 3);
    p = withCompletion(p, "1", 0, 1);
    saveProgress(p);
    expect(loadProgress("memory-cards")).toEqual({ gameId: "memory-cards", completedIds: ["1"], stars: { "1": 3 }, unlockedUpTo: 2 });
  });
  it("falls back to localStorage when IndexedDB is missing", async () => {
    await putItem("looks", { id: "a", v: 1 });
    await putItem("looks", { id: "a", v: 2 });
    await putItem("looks", { id: "b", v: 3 });
    expect(await listItems("looks")).toEqual([{ id: "a", v: 2 }, { id: "b", v: 3 }]);
  });
});
