import { describe, expect, it } from "vitest";
import { seeded } from "../../shared/random";
import { cardArt, MEMORY_LEVELS, starsFor } from "./levels";
import { dealCards } from "./shuffle";

describe("memory levels", () => {
  it("grows from 6 to 80 cards, with no limit on mistakes after level 3", () => {
    expect(MEMORY_LEVELS.map((l) => [l.cardCount, l.columns, l.rows, l.allowedErrors])).toEqual([
      [6, 3, 2, 6], [8, 4, 2, 7], [12, 4, 3, 8], [16, 4, 4, null], [20, 5, 4, null], [24, 6, 4, null],
      [30, 6, 5, null], [36, 6, 6, null], [42, 7, 6, null], [50, 10, 5, null], [80, 10, 8, null],
    ]);
    expect(MEMORY_LEVELS.filter((l) => l.isMega).map((l) => l.level)).toEqual([11]);
    expect(new Set(MEMORY_LEVELS.map((l) => l.theme)).size).toBe(11);
  });
  it.each(MEMORY_LEVELS)("level $level has the right number of distinct pictures", (l) => {
    expect(l.cardSet).toHaveLength(l.cardCount / 2);
    expect(new Set(l.cardSet.map((id) => cardArt(id).distinctKey)).size).toBe(l.cardCount / 2);
    expect(new Set(l.cardSet.map((id) => cardArt(id).image)).size).toBe(l.cardCount / 2);
  });
});

describe("dealing", () => {
  it("deals exactly two of each and a new order every time", () => {
    const set = MEMORY_LEVELS[9].cardSet;
    const a = dealCards(set, seeded(1)).map((c) => c.artId);
    const b = dealCards(set, seeded(2)).map((c) => c.artId);
    for (const id of set) expect(a.filter((x) => x === id)).toHaveLength(2);
    expect([...a].sort()).toEqual([...b].sort());
    expect(a).not.toEqual(b);
  });
  it("always gives at least one star", () => {
    expect([starsFor(0, 6), starsFor(4, 6), starsFor(6, 6)]).toEqual([3, 2, 1]);
    expect([starsFor(8, null, 8), starsFor(14, null, 8), starsFor(500, null, 8)]).toEqual([3, 2, 1]);
  });
});
