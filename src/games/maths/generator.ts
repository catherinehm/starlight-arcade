import { randInt, type Rng, pick, shuffled } from "../../shared/random";
import { makeHint, type MathsHint, type MathsOperation } from "./hints";

export type Difficulty = 1 | 2 | 3 | 4 | 5;
export interface MathsProblem {
  id: string;
  operation: MathsOperation;
  a: number;
  b: number;
  answer: number;
  choices: number[];
  difficulty: Difficulty;
  hint: MathsHint;
}
export const OPERATIONS: MathsOperation[] = ["add", "subtract", "multiply", "divide"];
export const SYMBOL: Record<MathsOperation, string> = { add: "+", subtract: "−", multiply: "×", divide: "÷" };

const SUM_LIMIT: Record<Difficulty, [min: number, max: number]> = { 1: [2, 10], 2: [8, 30], 3: [25, 99], 4: [100, 400], 5: [300, 999] };
function factors(d: Difficulty, rng: Rng): [number, number] {
  switch (d) {
    case 1: return [pick([1, 2, 5, 10], rng), randInt(1, 5, rng)];
    case 2: return [randInt(2, 5, rng), randInt(2, 10, rng)];
    case 3: return [randInt(3, 10, rng), randInt(3, 10, rng)];
    case 4: return [randInt(4, 12, rng), randInt(4, 12, rng)];
    case 5: return [randInt(3, 9, rng), randInt(12, 25, rng)];
  }
}

function numbers(operation: MathsOperation, d: Difficulty, rng: Rng): [a: number, b: number, answer: number] {
  if (operation === "add" || operation === "subtract") {
    const [min, max] = SUM_LIMIT[d];
    const total = randInt(min, max, rng);
    const smallest = Math.max(1, Math.floor(total * 0.15));
    const part = randInt(smallest, Math.max(smallest, total - smallest), rng);
    return operation === "add" ? [part, total - part, total] : [total, part, total - part];
  }
  const [x, y] = factors(d, rng);
  if (operation === "multiply") return rng() < 0.5 ? [x, y, x * y] : [y, x, x * y];
  return [x * y, x, y];
}

/** Three wrong answers that look believable, all different and within 0-999. */
export function makeChoices(problem: { operation: MathsOperation; a: number; b: number; answer: number }, rng: Rng): number[] {
  const { operation, a, b, answer } = problem;
  const slips = operation === "multiply" ? [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, a + b] : operation === "divide" ? [answer + 1, answer - 1, answer + 2, answer * 2, b] : [answer + 10, answer - 10, answer + 1, answer - 1, answer + 2, answer - 2, answer > 200 ? answer + 100 : answer + 3];
  const chosen = new Set([answer]);
  for (const n of [...shuffled(slips, rng), ...Array.from({ length: 12 }, (_, i) => answer + i + 3)]) {
    if (chosen.size === 4) break;
    if (n >= 0 && n <= 999) chosen.add(n);
  }
  for (let n = answer - 1; chosen.size < 4; n--) chosen.add(n);
  return shuffled([...chosen], rng);
}

export function makeProblem(operation: MathsOperation, difficulty: Difficulty, rng: Rng = Math.random): MathsProblem {
  const [a, b, answer] = numbers(operation, difficulty, rng);
  return { id: `${operation}-${a}-${b}-${Math.floor(rng() * 1e9).toString(36)}`, operation, a, b, answer, choices: makeChoices({ operation, a, b, answer }, rng), difficulty, hint: makeHint(operation, a, b) };
}

/** Difficulty climbs after four first-try answers in a row and eases off after two misses in a row. */
export interface Climb { difficulty: Difficulty; run: number }
export function nextClimb({ difficulty, run }: Climb, firstTry: boolean): Climb {
  const next = firstTry ? Math.max(run, 0) + 1 : Math.min(run, 0) - 1;
  if (next >= 4) return { difficulty: Math.min(5, difficulty + 1) as Difficulty, run: 0 };
  if (next <= -2) return { difficulty: Math.max(1, difficulty - 1) as Difficulty, run: 0 };
  return { difficulty, run: next };
}
