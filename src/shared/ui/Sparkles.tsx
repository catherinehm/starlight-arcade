import { useMemo } from "react";
import { twinklePath } from "../art/svg";

/** Soft twinkling background. Decorative only. */
export function Sparkles({ count = 22, seed = 1 }: { count?: number; seed?: number }) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (k: number) => Math.abs(Math.sin((i + 1) * 12.9898 * k + seed * 78.233) * 43758.5453) % 1;
        return { left: `${r(1) * 100}%`, top: `${r(2) * 100}%`, size: 10 + r(3) * 24, delay: `${-r(4) * 5}s`, colour: ["#fff", "var(--star)", "#fff", "var(--blush)"][i % 4] };
      }),
    [count, seed],
  );
  return (
    <div className="sparkles" aria-hidden="true">
      {stars.map((s, i) => (
        <svg key={i} viewBox="0 0 20 20" style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }}>
          <path d={twinklePath(10, 10, 10)} fill={s.colour} />
        </svg>
      ))}
    </div>
  );
}

/** A burst of falling hearts and stars for celebrations. */
export function Confetti({ count = 46 }: { count?: number }) {
  const colours = ["var(--star)", "var(--blush)", "var(--teal)", "var(--purple)", "var(--sky)", "#fff"];
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, background: colours[i % 6], animationDelay: `${((i * 13) % 20) / 10}s`, animationDuration: `${2.4 + ((i * 7) % 16) / 10}s`, borderRadius: i % 2 ? "50%" : "4px" }} />
      ))}
    </div>
  );
}
