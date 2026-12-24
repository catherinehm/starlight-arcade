export type MathsOperation = "add" | "subtract" | "multiply" | "divide";
export type HintVisual =
  | { kind: "place-value-blocks"; tens: number[]; ones: number[] }
  | { kind: "number-line"; start: number; jumps: number[] }
  | { kind: "array"; rows: number; cols: number }
  | { kind: "grouping"; total: number; groups: number };

export interface MathsHint {
  tip: string;
  visual: HintVisual;
  steps: string[];
}

/** 247 -> [200, 40, 7], without zeros. */
export function placeParts(n: number): number[] {
  return [Math.floor(n / 100) * 100, Math.floor((n % 100) / 10) * 10, n % 10].filter(Boolean);
}

/** A tip, a picture and worked steps. The last step always leaves "?" for the player. */
export function makeHint(operation: MathsOperation, a: number, b: number): MathsHint {
  switch (operation) {
    case "add": {
      if (a + b < 100) {
        const [ta, oa, tb, ob] = [Math.floor(a / 10), a % 10, Math.floor(b / 10), b % 10];
        const tens = (ta + tb) * 10;
        return {
          tip: tens ? "Add the tens, then the ones." : "Count all the blocks.",
          visual: { kind: "place-value-blocks", tens: [ta, tb], ones: [oa, ob] },
          steps: tens ? [`${ta * 10} + ${tb * 10} = ${tens}`, `${oa} + ${ob} = ${oa + ob}`, `${tens} + ${oa + ob} = ?`] : [`${oa} + ${ob} = ?`],
        };
      }
      const [big, small] = a >= b ? [a, b] : [b, a];
      return jumpsHint("Start at the big number and jump forward.", big, placeParts(small), 1);
    }
    case "subtract":
      return jumpsHint("Start at the big number and jump back.", a, b <= 10 ? Array.from({ length: b }, () => 1) : placeParts(b), -1);
    case "multiply": {
      const [rows, cols] = a <= b ? [a, b] : [b, a];
      const near = rows > 1 ? [`${rows - 1} × ${cols} = ${(rows - 1) * cols}`, `${(rows - 1) * cols} + ${cols} = ?`] : [`${rows} × ${cols} = ?`];
      return { tip: `${rows} rows with ${cols} in each.`, visual: { kind: "array", rows, cols }, steps: near };
    }
    case "divide":
      return { tip: `Share ${a} into ${b} groups. How many in each?`, visual: { kind: "grouping", total: a, groups: b }, steps: [`${b} × ? = ${a}`, `${a} ÷ ${b} = ?`] };
  }
}

function jumpsHint(tip: string, start: number, sizes: number[], sign: 1 | -1): MathsHint {
  let at = start;
  const op = sign > 0 ? "+" : "−";
  const steps =
    sizes.length > 3
      ? [`${start} ${op} ${sizes.length} = ?`]
      : sizes.map((size, i) => {
          const line = `${at} ${op} ${size} = ${i === sizes.length - 1 ? "?" : at + sign * size}`;
          at += sign * size;
          return line;
        });
  return { tip, visual: { kind: "number-line", start, jumps: sizes.map((s) => s * sign) }, steps: steps.length ? steps : [`${start} ${op} 0 = ?`] };
}
