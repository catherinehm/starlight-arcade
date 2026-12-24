import { describe, expect, it } from "vitest";
import { seeded } from "../../shared/random";
import { type Climb, type Difficulty, makeProblem, nextClimb, OPERATIONS } from "./generator";
import { placeParts } from "./hints";

const LEVELS: Difficulty[] = [1, 2, 3, 4, 5];
const work = { add: (a: number, b: number) => a + b, subtract: (a: number, b: number) => a - b, multiply: (a: number, b: number) => a * b, divide: (a: number, b: number) => a / b };

describe.each(OPERATIONS)("%s problems", (operation) => {
  it("stay within 0-999, are whole, and have exactly one right answer among four", () => {
    const rng = seeded(7);
    for (const d of LEVELS)
      for (let i = 0; i < 1500; i++) {
        const p = makeProblem(operation, d, rng);
        for (const n of [p.a, p.b, p.answer, ...p.choices]) if (!Number.isInteger(n) || n < 0 || n > 999) throw new Error(`${p.a} ${operation} ${p.b}: ${n}`);
        expect(work[operation](p.a, p.b)).toBe(p.answer);
        expect(p.choices).toHaveLength(4);
        expect(new Set(p.choices).size).toBe(4);
        expect(p.choices.filter((c) => c === p.answer)).toHaveLength(1);
      }
  });
  it("have a hint picture that shows this very sum, and leaves the answer to the player", () => {
    const rng = seeded(11);
    for (const d of LEVELS)
      for (let i = 0; i < 400; i++) {
        const { a, b, answer, hint } = makeProblem(operation, d, rng);
        const v = hint.visual;
        expect(hint.tip.length).toBeGreaterThan(5);
        expect(hint.steps.at(-1)).toContain("?");
        if (v.kind === "place-value-blocks") {
          expect(operation).toBe("add");
          expect([v.tens[0] * 10 + v.ones[0], v.tens[1] * 10 + v.ones[1]]).toEqual([a, b]);
        } else if (v.kind === "number-line") {
          expect(["add", "subtract"]).toContain(operation);
          expect(v.start + v.jumps.reduce((x, y) => x + y, 0)).toBe(answer);
        } else if (v.kind === "array") {
          expect(operation).toBe("multiply");
          expect(v.rows * v.cols).toBe(answer);
        } else {
          expect(operation).toBe("divide");
          expect(v.total / v.groups).toBe(answer);
        }
      }
  });
  it("grow with difficulty", () => {
    const average = (d: Difficulty) => {
      const rng = seeded(3);
      return Array.from({ length: 300 }, () => makeProblem(operation, d, rng)).reduce((sum, p) => sum + Math.max(p.a, p.answer), 0) / 300;
    };
    const sizes = LEVELS.map(average);
    expect([...sizes].sort((x, y) => x - y)).toEqual(sizes);
  });
});

describe("climbing", () => {
  it("goes up after four in a row and down after two misses", () => {
    let c: Climb = { difficulty: 1, run: 0 };
    for (let i = 0; i < 4; i++) c = nextClimb(c, true);
    expect(c).toEqual({ difficulty: 2, run: 0 });
    c = nextClimb(nextClimb(c, false), false);
    expect(c).toEqual({ difficulty: 1, run: 0 });
  });
  it("splits numbers into hundreds, tens and ones", () => expect([placeParts(247), placeParts(300), placeParts(5)]).toEqual([[200, 40, 7], [300], [5]]));
});
