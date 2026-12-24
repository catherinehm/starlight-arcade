import { memo, useEffect, useMemo, useRef, useState } from "react";
import { svgDataUrl, svgDoc } from "../../shared/art/icons";
import { INK } from "../../shared/art/svg";
import { playSfx } from "../../shared/audio/audio";
import { readLocal, removeLocal, writeLocal } from "../../shared/storage/storage";
import type { GameProps } from "../../shared/types";
import { ChunkyButton, HomeButton, UiIcon } from "../../shared/ui/Buttons";
import { WinPanel } from "../../shared/ui/RoundEnd";
import { Confetti } from "../../shared/ui/Sparkles";
import { type PaintPicture, type PaintRegion, savePainting } from "./pictures";
import { type Point, usePanZoom } from "./usePanZoom";
import { viewBoxOf } from "./zoom";

const Region = memo(function Region({ region, hex, target, wobble }: { region: PaintRegion; hex?: string; target: boolean; wobble: boolean }) {
  const [x, y, radius] = region.label;
  return (
    <g className={wobble ? "wobble-region" : undefined} data-region={region.id}>
      <path d={region.path} fillRule="evenodd" fill={hex ?? (target ? "url(#target)" : "#fff")} stroke={INK} strokeWidth="0.8" className={hex ? "filled" : undefined} />
      {!hex && (
        <text x={x} y={y} fontSize={Math.min(12, radius * 1.3)} className="region-number">
          {region.colourNumber}
        </text>
      )}
    </g>
  );
});

export function NumberPaint({ picture, goHome, exit, complete }: GameProps & { picture: PaintPicture }) {
  const key = `paint.${picture.id}`;
  const [filled, setFilled] = useState<ReadonlySet<number>>(() => new Set(readLocal<number[]>(key, [])));
  const [colour, setColour] = useState(1);
  const [wobble, setWobble] = useState<number>();
  const [phase, setPhase] = useState<"paint" | "sparkle" | "win">("paint");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const left = useMemo(() => {
    const counts = new Map<number, number>();
    for (const r of picture.regions) if (!filled.has(r.id)) counts.set(r.colourNumber, (counts.get(r.colourNumber) ?? 0) + 1);
    return counts;
  }, [picture, filled]);
  const hexOf = useMemo(() => new Map(picture.palette.map((p) => [p.number, p.hex])), [picture]);

  const fill = (region: PaintRegion) => {
    const next = new Set(filled).add(region.id);
    setFilled(next);
    if (next.size === picture.regions.length) {
      removeLocal(key);
      complete(3);
      playSfx("cheer");
      setPhase("sparkle");
      zoom.reset();
      const fills = Object.fromEntries(picture.regions.map((r) => [r.id, hexOf.get(r.colourNumber)!]));
      const image = picture.under + picture.regions.map((r) => `<path d="${r.path}" fill-rule="evenodd" fill="${fills[r.id]}" stroke="${INK}" stroke-width=".8"/>`).join("") + picture.details;
      void savePainting({ pictureId: picture.id, kind: "numbered", fills, imageDataUrl: svgDataUrl(svgDoc(image, picture.viewBox, 'width="480" height="360"')) }).catch(() => undefined);
      timer.current = setTimeout(() => setPhase("win"), 2200);
      return;
    }
    writeLocal(key, [...next]);
    if ((left.get(region.colourNumber) ?? 0) <= 1) {
      playSfx("match");
      const after = picture.palette.map((p) => p.number).filter((n) => n !== region.colourNumber && left.has(n));
      setColour(after.find((n) => n > region.colourNumber) ?? after[0]);
    } else playSfx("tap");
  };

  const onTap = (at: Point, target: Element) => {
    if (phase !== "paint") return;
    const id = Number(target.closest("[data-region]")?.getAttribute("data-region"));
    const tapped = picture.regions.find((r) => r.id === id);
    if (tapped && !filled.has(tapped.id) && tapped.colourNumber === colour) return fill(tapped);
    // Small fingers: a near miss still counts when the right number is close by.
    const reach = 20 / zoom.scale();
    const near = picture.regions
      .filter((r) => r.colourNumber === colour && !filled.has(r.id) && r.label[2] < reach)
      .map((r) => ({ r, d: Math.hypot(r.label[0] - at.x, r.label[1] - at.y) }))
      .sort((a, b) => a.d - b.d)[0];
    if (near && near.d < reach) return fill(near.r);
    if (tapped && !filled.has(tapped.id)) {
      playSfx("oops");
      setWobble(tapped.id);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setWobble(undefined), 500);
    }
  };
  const zoom = usePanZoom({ onTap });

  return (
    <main className="screen paint">
      <header className="topbar">
        <HomeButton onClick={goHome} />
        <ChunkyButton label="Back" icon="back" onClick={exit} />
        <h1 className="sr-only">{picture.title}</h1>
        <div className="star-bar" role="progressbar" aria-label="Painted" aria-valuemin={0} aria-valuemax={picture.regions.length} aria-valuenow={filled.size}>
          <span className="star-fill" style={{ width: `${(filled.size / picture.regions.length) * 100}%` }} />
          <UiIcon name="star" />
        </div>
        <ChunkyButton label="Zoom out" icon="minus" disabled={zoom.view.k <= 1} onClick={() => zoom.zoomBy(1 / 1.6)} />
        <ChunkyButton label="Zoom in" icon="plus" disabled={zoom.view.k >= 6} onClick={() => zoom.zoomBy(1.6)} />
      </header>
      <div className="paint-body">
        <div className="easel">
          <svg ref={zoom.svg} viewBox={viewBoxOf(zoom.view)} {...zoom.handlers} data-testid="picture">
            <pattern id="target" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="5" height="5" fill="#fff" />
              <rect width="2.2" height="5" fill="#d5c9f7" />
            </pattern>
            <g dangerouslySetInnerHTML={{ __html: picture.under }} />
            {picture.regions.map((r) => (
              <Region key={r.id} region={r} hex={filled.has(r.id) ? hexOf.get(r.colourNumber) : undefined} target={r.colourNumber === colour} wobble={wobble === r.id} />
            ))}
            <g pointerEvents="none" dangerouslySetInnerHTML={{ __html: picture.details }} />
          </svg>
          {phase === "sparkle" && <Confetti />}
        </div>
        <div className="pots" role="group" aria-label="Colours">
          {picture.palette.map((p) => {
            const remaining = left.get(p.number) ?? 0;
            return (
              <button key={p.number} type="button" className={`pot ${remaining ? "" : "finished"}`} disabled={!remaining} aria-label={`Colour ${p.number}, ${remaining} left`} aria-pressed={colour === p.number} style={{ background: p.hex }} onClick={() => { playSfx("tap"); setColour(p.number); }}>
                {remaining ? <b>{p.number}</b> : <UiIcon name="check" />}
              </button>
            );
          })}
        </div>
      </div>
      {phase === "win" && <WinPanel stars={3} title="Beautiful!" onDone={exit} />}
    </main>
  );
}
