import { Fragment } from "react";
import { edge } from "../../shared/art/svg";
import type { HintVisual } from "./hints";

const LINE = "#17807F";
const TEAL = "#4CC3BC";
const PURPLE = "#B28BE4";
const PINK = "#F59BC0";

/** Both numbers side by side: ten-sticks, then single cubes. */
function Blocks({ tens, ones }: { tens: number[]; ones: number[] }) {
  const cube = 15;
  const wide = (i: number) => Math.max(34, tens[i] * (cube + 6) + (ones[i] ? 3 * (cube + 3) + 6 : 0));
  const second = wide(0) + 48;
  const width = second + wide(1);
  const group = (i: number) => {
    const fill = [TEAL, PURPLE][i];
    return (
      <g key={i} transform={`translate(${i * second} 4)`} fill={fill} stroke={edge(fill)} strokeWidth="1.4">
        {Array.from({ length: tens[i] }, (_, t) => (
          <g key={t} transform={`translate(${t * (cube + 6)} 0)`}>
            {Array.from({ length: 10 }, (_, c) => <rect key={c} y={c * 12.4} width={cube} height="12" rx="3.5" />)}
          </g>
        ))}
        {Array.from({ length: ones[i] }, (_, o) => <rect key={`o${o}`} x={tens[i] * (cube + 6) + (tens[i] ? 6 : 0) + (o % 3) * (cube + 3)} y={108 - Math.floor(o / 3) * (cube + 3)} width={cube} height={cube} rx="4" />)}
        <text x={wide(i) / 2} y="154" className="hint-number" textAnchor="middle">{tens[i] * 10 + ones[i]}</text>
      </g>
    );
  };
  return <svg viewBox={tens.some(Boolean) ? `-2 0 ${width + 4} 166` : `-2 60 ${width + 4} 104`}>{group(0)}<text x={second - 24} y={tens.some(Boolean) ? 84 : 112} className="hint-number" textAnchor="middle">+</text>{group(1)}</svg>;
}

function NumberLine({ start, jumps }: { start: number; jumps: number[] }) {
  const stops = jumps.reduce<number[]>((all, j) => [...all, all[all.length - 1] + j], [start]);
  const back = jumps[0] < 0;
  const small = jumps.length > 3;
  // Even spacing keeps big and tiny jumps readable.
  const x = (i: number) => (back ? 345 - (i * 310) / jumps.length : 35 + (i * 310) / jumps.length);
  return (
    <svg viewBox="0 0 380 200">
      <line x1="12" x2="368" y1="140" y2="140" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
      {stops.map((n, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <>
              <path d={`M${x(i - 1)} 132Q${(x(i - 1) + x(i)) / 2} ${small ? 74 : 26} ${x(i)} 132`} fill="none" stroke={[PURPLE, PINK, TEAL][(i - 1) % 3]} strokeWidth="6" strokeLinecap="round" />
              <text x={(x(i - 1) + x(i)) / 2} y={small ? 88 : 62} textAnchor="middle" className={small ? "hint-small" : "hint-number"}>{small ? "" : `${back ? "−" : "+"}${Math.abs(jumps[i - 1])}`}</text>
            </>
          )}
          <circle cx={x(i)} cy="140" r={small ? 7 : 10} fill={i === stops.length - 1 ? "#FFD66B" : "#fff"} stroke={LINE} strokeWidth="4" />
          <text x={x(i)} y="184" textAnchor="middle" className={small ? "hint-small" : "hint-number"}>{i === stops.length - 1 ? "?" : n}</text>
        </Fragment>
      ))}
      {small && <text x="190" y="50" textAnchor="middle" className="hint-number">{`${back ? "−" : "+"}1, ${jumps.length} times`}</text>}
    </svg>
  );
}

function DotArray({ rows, cols }: { rows: number; cols: number }) {
  const step = Math.min(320 / cols, 230 / rows, 44);
  const left = 46 + (320 - step * cols) / 2;
  return (
    <svg viewBox="0 0 380 290">
      {Array.from({ length: rows * cols }, (_, i) => (
        <circle key={i} cx={left + ((i % cols) + 0.5) * step} cy={44 + (Math.floor(i / cols) + 0.5) * step} r={step * 0.38} fill={Math.floor(i / cols) % 2 ? PINK : TEAL} stroke={edge(Math.floor(i / cols) % 2 ? PINK : TEAL)} strokeWidth={step > 20 ? 2.5 : 1.2} />
      ))}
      <text x={left + (step * cols) / 2} y="30" textAnchor="middle" className="hint-number">{cols}</text>
      <text x={left - 22} y={52 + (step * rows) / 2} textAnchor="middle" className="hint-number">{rows}</text>
    </svg>
  );
}

function Groups({ total, groups }: { total: number; groups: number }) {
  const each = total / groups;
  const perRow = groups <= 4 ? groups : Math.ceil(groups / (groups > 8 ? 3 : 2));
  const rows = Math.ceil(groups / perRow);
  const [w, h] = [364 / perRow, 276 / rows];
  const r = Math.min(w, h) / 2 - 5;
  const side = Math.ceil(Math.sqrt(each));
  const step = Math.min((r * 1.42) / side, 26);
  return (
    <svg viewBox="0 0 380 290">
      {Array.from({ length: groups }, (_, g) => {
        const [cx, cy] = [8 + ((g % perRow) + 0.5) * w, 7 + (Math.floor(g / perRow) + 0.5) * h];
        const lines = Math.ceil(each / side);
        return (
          <g key={g}>
            <circle cx={cx} cy={cy} r={r} fill={g % 2 ? "#E6DFFA" : "#DDF6F3"} stroke={LINE} strokeWidth="3.5" />
            {Array.from({ length: each }, (_, i) => (
              <circle key={i} cx={cx + ((i % side) - (side - 1) / 2) * step} cy={cy + (Math.floor(i / side) - (lines - 1) / 2) * step} r={step * 0.36} fill={PINK} stroke={edge(PINK)} strokeWidth={step > 14 ? 2 : 1} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function HintPicture({ visual }: { visual: HintVisual }) {
  switch (visual.kind) {
    case "place-value-blocks": return <Blocks {...visual} />;
    case "number-line": return <NumberLine {...visual} />;
    case "array": return <DotArray {...visual} />;
    case "grouping": return <Groups {...visual} />;
  }
}
