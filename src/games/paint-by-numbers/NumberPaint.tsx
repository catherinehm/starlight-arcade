import { memo, useEffect, useMemo, useRef, useState } from "react";
import { svgDataUrl, svgDoc } from "../../shared/art/icons";
import { mix } from "../../shared/art/svg";
import { designUrl } from "../../shared/art/design";
import { playSfx } from "../../shared/audio/audio";
import { readLocal, removeLocal, writeLocal } from "../../shared/storage/storage";
import type { GameProps } from "../../shared/types";
import { UiIcon } from "../../shared/ui/Buttons";
import { WinPanel } from "../../shared/ui/RoundEnd";
import { Confetti } from "../../shared/ui/Sparkles";
import { PictureButton, useStageSize } from "../../shared/ui/Stage";
import { PaintStage, pictureFrame } from "./PaintStage";
import { LINE, type PaintPicture, type PaintRegion, savePainting } from "./pictures";
import { type Point, usePanZoom } from "./usePanZoom";
import { viewBoxOf } from "./zoom";

/** White paint gets a hint of lilac, so a painted shape never looks unpainted. */
const paintHex = (hex: string) => {
  const dark = 765 - [1, 3, 5].reduce((sum, i) => sum + Number.parseInt(hex.slice(i, i + 2), 16), 0);
  return dark < 80 ? mix(hex, "#B9A6EE", 0.34 * (1 - dark / 90)) : hex;
};
const Region = memo(function Region({ region, hex, pale, target, wobble }: { region: PaintRegion; hex?: string; pale: string; target: boolean; wobble: boolean }) {
  return (
    <g className={wobble ? "wobble-region" : undefined} data-region={region.id}>
      <path d={region.path} fillRule="evenodd" fill={hex ?? (target ? "url(#target)" : pale)} stroke={LINE} strokeWidth="0.8" className={hex ? "filled" : undefined} />
    </g>
  );
});

export function NumberPaint({ picture, goHome, exit, complete }: GameProps & { picture: PaintPicture }) {
  const size = useStageSize();
  const { pad, ...frame } = pictureFrame(size, picture.bleed, true);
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
  const hexOf = useMemo(() => new Map(picture.palette.map((p) => [p.number, paintHex(p.hex)])), [picture]);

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
      const image = picture.under + picture.regions.map((r) => `<path d="${r.path}" fill-rule="evenodd" fill="${fills[r.id]}" stroke="${LINE}" stroke-width=".8"/>`).join("") + picture.details;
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
  const zoom = usePanZoom({ onTap, pad });

  // Full-screen pictures reach under the big signs, so those shrink out of the way as soon as painting starts.
  const compact = size.wide || Boolean(picture.bleed && filled.size);
  return (
    <PaintStage
      size={size}
      title={picture.title}
      goHome={goHome}
      zoom={zoom}
      picture={
        <div className={`easel ${picture.bleed && !size.wide ? "bleed" : ""}`} style={frame}>
          <svg ref={zoom.svg} viewBox={viewBoxOf(zoom.view)} {...zoom.handlers} style={zoom.view.k === 1 && (size.wide || !picture.bleed) ? { overflow: "hidden" } : undefined} data-testid="picture">
            <pattern id="target" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="#fff" />
              <rect width="2.4" height="6" fill="#E3D6F8" />
            </pattern>
            <pattern id="glitter" width="26" height="26" patternUnits="userSpaceOnUse">
              {[[3, 4, 0.7], [11, 9, 0.5], [19, 3, 0.6], [23, 14, 0.8], [7, 17, 0.6], [15, 21, 0.7], [2, 24, 0.5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#fff" />)}
            </pattern>
            {picture.bleed ? <image href={designUrl("plate-paint")} width="480" height="360" preserveAspectRatio="none" /> : <rect width="480" height="360" fill="#fff" />}
            <g dangerouslySetInnerHTML={{ __html: picture.under }} />
            {picture.regions.map((r) => (
              <Region key={r.id} region={r} hex={filled.has(r.id) ? hexOf.get(r.colourNumber) : undefined} pale={mix("#ffffff", hexOf.get(r.colourNumber)!, 0.14)} target={r.colourNumber === colour} wobble={wobble === r.id} />
            ))}
            <rect width="480" height="360" fill="url(#glitter)" opacity=".5" pointerEvents="none" />
            <g pointerEvents="none" dangerouslySetInnerHTML={{ __html: picture.details }} />
            {picture.regions.map((r) => !filled.has(r.id) && <text key={r.id} x={r.label[0]} y={r.label[1]} fontSize={Math.min(12, r.label[2] * 1.3)} className={r.colourNumber === colour ? "region-number now" : "region-number"}>{r.colourNumber}</text>)}
          </svg>
          {phase === "sparkle" && <Confetti />}
        </div>
      }
      palette={
        <div className="pots">
          {picture.palette.map((p) => {
            const remaining = left.get(p.number) ?? 0;
            return (
              <button key={p.number} type="button" className="pot" disabled={!remaining} aria-label={`Colour ${p.number}, ${remaining} left`} aria-pressed={colour === p.number} style={{ background: hexOf.get(p.number) }} onClick={() => { playSfx("tap"); setColour(p.number); }}>
                {remaining ? p.number : <UiIcon name="check" />}
              </button>
            );
          })}
        </div>
      }
      whole
      progress={
        <div className="painted" role="progressbar" aria-label="Painted" aria-valuemin={0} aria-valuemax={picture.regions.length} aria-valuenow={filled.size}>
          <span style={{ width: `${(filled.size / picture.regions.length) * 100}%` }} />
        </div>
      }
    >
      {compact ? (
        <>
          <button type="button" className="mini-sign teal" aria-label="Blank Canvas" style={{ top: size.wide ? 486 : 552 }} onClick={() => { playSfx("tap"); window.location.hash = "/paint-by-numbers/free"; }}><img src={designUrl("p-blank")} alt="" draggable={false} /></button>
          <button type="button" className="mini-sign lilac" aria-label="My House" style={{ top: size.wide ? 668 : 706 }} onClick={() => { playSfx("tap"); window.location.hash = "/paint-by-numbers/house"; }}><img src={designUrl("p-house")} alt="" draggable={false} /></button>
        </>
      ) : (
        <>
          <PictureButton label="Blank Canvas" art="p-blank" x={22 + (size.width - 1152) / 4} y={678} w={522} h={165} onClick={() => { window.location.hash = "/paint-by-numbers/free"; }} />
          <PictureButton label="My House" art="p-house" right={26 + (size.width - 1152) / 4} y={680} w={554} h={163} onClick={() => { window.location.hash = "/paint-by-numbers/house"; }} />
        </>
      )}
      {phase === "win" && <WinPanel stars={3} title="Beautiful!" onDone={exit} />}
    </PaintStage>
  );
}
