import { Fragment } from "react";
import type { HintVisual } from "./hints";

const INK = "#3E4A6B";
const TEAL = "#5FC9C3";
const PINK = "#F07FA8";

function Blocks({ tens, ones }: { tens: number[]; ones: number[] }) {
  // Each number has its own colour; ten-sticks beside single cubes.
  const row = (i: number) => {
    const fill = [TEAL, PINK][i];
    return (
      <g key={i} transform={`translate(14 ${14 + i * 150})`} fill={fill} stroke={INK} strokeWidth="2">
        {Array.from({ length: tens[i] }, (_, t) => (
          <g key={t} transform={`translate(${t * 20} 0)`}>
            {Array.from({ length: 10 }, (_, c) => <rect key={c} y={c * 12.4} width="15" height="12.4" rx="2" />)}
          </g>
        ))}
        {Array.from({ length: ones[i] }, (_, o) => (
          <rect key={`o${o}`} x={tens[i] * 20 + (tens[i] ? 14 : 0) + (o % 3) * 24} y={Math.floor(o / 3) * 26 + 44 * Number(ones[i] < 4) } width="19" height="19" rx="4" />
        ))}
        <text x="352" y="76" className="hint-number" textAnchor="end">{tens[i] * 10 + ones[i]}</text>
      </g>
    );
  };
  return <svg viewBox="0 0 380 300">{row(0)}{row(1)}</svg>;
}

function NumberLine({ start, jumps }: { start: number; jumps: number[] }) {
  const stops = jumps.reduce<number[]>((all, j) => [...all, all[all.length - 1] + j], [start]);
  const back = jumps[0] < 0;
  const small = jumps.length > 3;
  // Even spacing keeps big and tiny jumps readable.
  const x = (i: number) => (back ? 345 - (i * 310) / jumps.length : 35 + (i * 310) / jumps.length);
  return (
    <svg viewBox="0 0 380 200">
      <line x1="12" x2="368" y1="140" y2="140" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      {stops.map((n, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <>
              <path d={`M${x(i - 1)} 132Q${(x(i - 1) + x(i)) / 2} ${small ? 74 : 26} ${x(i)} 132`} fill="none" stroke={[PINK, TEAL, "#9C86D9"][(i - 1) % 3]} strokeWidth="6" strokeLinecap="round" />
              <text x={(x(i - 1) + x(i)) / 2} y={small ? 88 : 62} textAnchor="middle" className={small ? "hint-small" : "hint-number"}>{small ? "" : `${back ? "−" : "+"}${Math.abs(jumps[i - 1])}`}</text>
            </>
          )}
          <circle cx={x(i)} cy="140" r={small ? 7 : 10} fill={i === stops.length - 1 ? "#FFD66B" : "#fff"} stroke={INK} strokeWidth="4" />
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
        <circle key={i} cx={left + ((i % cols) + 0.5) * step} cy={44 + (Math.floor(i / cols) + 0.5) * step} r={step * 0.38} fill={Math.floor(i / cols) % 2 ? PINK : TEAL} stroke={INK} strokeWidth={step > 20 ? 2.5 : 1.2} />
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
            <circle cx={cx} cy={cy} r={r} fill={g % 2 ? "#E6DFFA" : "#DDF6F3"} stroke={INK} strokeWidth="3.5" />
            {Array.from({ length: each }, (_, i) => (
              <circle key={i} cx={cx + ((i % side) - (side - 1) / 2) * step} cy={cy + (Math.floor(i / side) - (lines - 1) / 2) * step} r={step * 0.36} fill={PINK} stroke={INK} strokeWidth={step > 14 ? 2 : 1} />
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
