import { useEffect, useRef, useState } from "react";
import { icon, svgDataUrl, svgDoc } from "../../shared/art/icons";
import { INK, path } from "../../shared/art/svg";
import { playSfx } from "../../shared/audio/audio";
import { readLocal, removeLocal, writeLocal } from "../../shared/storage/storage";
import type { GameProps } from "../../shared/types";
import { Art } from "../../shared/ui/Art";
import { ChunkyButton, HomeButton } from "../../shared/ui/Buttons";
import { SwatchGrid, useUndoable } from "../../shared/ui/Salon";
import { Sparkles } from "../../shared/ui/Sparkles";
import { BLANK, PAINTS, type PaintPicture, savePainting, thumbArt } from "./pictures";
import { type Point, usePanZoom } from "./usePanZoom";
import { viewBoxOf } from "./zoom";

interface Stroke { colour: string; width: number; d: string }
interface Painting { fills: Record<number, string>; strokes: Stroke[] }
const EMPTY: Painting = { fills: {}, strokes: [] };
const BRUSHES = [4, 10, 22];
const BUCKET = `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${path("M24 40L52 12L86 46L52 80Q46 84 40 80L22 60Q16 52 24 40Z", "#C3B6EE")}${path("M22 48L82 48L52 80Q46 84 40 80L22 60Z", "#5FC9C3")}${path("M88 58Q100 78 88 84Q76 78 88 58Z", "#5FC9C3")}</g>`;
const strokeArt = (s: Stroke) => `<path d="${s.d}" fill="none" stroke="${s.colour}" stroke-width="${s.width}" stroke-linecap="round" stroke-linejoin="round"/>`;

export function BlankChooser({ goHome, exit }: GameProps) {
  return (
    <main className="screen">
      <Sparkles seed={8} />
      <header className="topbar">
        <HomeButton onClick={goHome} />
        <ChunkyButton label="Back" icon="back" onClick={exit} />
        <h1 className="banner">Blank Canvas</h1>
      </header>
      <div className="level-scroll blanks">
        {BLANK.map((b) => (
          <button key={b.id} type="button" className="level-card" aria-label={b.title} onClick={() => { playSfx("sparkle"); window.location.hash = `/paint-by-numbers/${b.id}`; }}>
            <Art markup={thumbArt(b.id)} viewBox="-14 2 128 96" className="blank-art" />
          </button>
        ))}
      </div>
    </main>
  );
}

export function FreePaint({ picture, goHome }: GameProps & { picture: PaintPicture }) {
  const key = `free.${picture.id}`;
  const art = useUndoable<Painting>(() => readLocal(key, EMPTY));
  const [tool, setTool] = useState<"brush" | "bucket" | "eraser">("brush");
  const [size, setSize] = useState(1);
  const [colour, setColour] = useState(PAINTS[20]);
  const [saving, setSaving] = useState(false);
  const live = useRef<{ stroke: Stroke; last: Point } | null>(null);
  const livePath = useRef<SVGPathElement>(null);
  const { fills, strokes } = art.value;
  useEffect(() => {
    if (!saving) writeLocal(key, art.value);
  }, [art.value, key, saving]);

  const showLive = () => {
    const s = live.current?.stroke;
    const el = livePath.current;
    if (!el) return;
    el.setAttribute("d", s?.d ?? "");
    if (s) {
      el.setAttribute("stroke", s.colour);
      el.setAttribute("stroke-width", String(s.width));
    }
  };
  const f = (n: number) => n.toFixed(1);
  const draw = {
    start: (p: Point) => {
      live.current = { stroke: { colour: tool === "eraser" ? "#FFFFFF" : colour.hex, width: BRUSHES[size], d: `M${f(p.x)} ${f(p.y)}l0.1 0` }, last: p };
      showLive();
    },
    move: (p: Point) => {
      const now = live.current;
      if (!now || Math.hypot(p.x - now.last.x, p.y - now.last.y) < 1) return;
      now.stroke.d += `L${f(p.x)} ${f(p.y)}`;
      now.last = p;
      showLive();
    },
    end: () => {
      const stroke = live.current?.stroke;
      live.current = null;
      if (stroke) art.change((a) => ({ ...a, strokes: [...a.strokes, stroke] }));
      showLive();
    },
    cancel: () => {
      live.current = null;
      showLive();
    },
  };
  const zoom = usePanZoom({
    draw: tool === "bucket" ? undefined : draw,
    onTap: (_at, target) => {
      const id = Number(target.closest("[data-region]")?.getAttribute("data-region") ?? 0);
      playSfx("tap");
      art.change((a) => ({ ...a, fills: { ...a.fills, [id]: colour.hex } }));
    },
  });

  const blank = Object.keys(fills).length === 0 && strokes.length === 0;
  const finish = async () => {
    if (saving) return;
    setSaving(true);
    const base = `<rect width="480" height="360" fill="${fills[0] ?? "#fff"}"/>` + picture.regions.map((r) => `<path d="${r.path}" fill-rule="evenodd" fill="${fills[r.id] ?? "#fff"}"/>`).join("");
    const strokeLayer = strokes.map(strokeArt).join("");
    const lines = `<g fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">${picture.regions.map((r) => `<path d="${r.path}"/>`).join("")}</g>${picture.details}`;
    const doc = (body: string) => svgDataUrl(svgDoc(body, picture.viewBox, 'width="480" height="360"'));
    try {
      await savePainting({ pictureId: picture.id, kind: "free", fills, freeStrokesDataUrl: doc(strokeLayer), imageDataUrl: doc(base + strokeLayer + lines) });
      removeLocal(key);
      playSfx("cheer");
      window.location.hash = "/paint-by-numbers/house";
    } catch {
      setSaving(false);
    }
  };

  return (
    <main className="screen paint">
      <header className="topbar">
        <HomeButton onClick={goHome} />
        <ChunkyButton label="Back" icon="back" onClick={() => { window.location.hash = "/paint-by-numbers/free"; }} />
        <h1 className="sr-only">{picture.title}</h1>
        <div className="brushes" role="group" aria-label="Tools">
          <ChunkyButton label="Brush" aria-pressed={tool === "brush"} onClick={() => setTool("brush")}><Art markup={icon("makeupbrush", { colour: colour.hex })} className="ui-icon" /></ChunkyButton>
          {picture.regions.length > 0 && <ChunkyButton label="Fill" aria-pressed={tool === "bucket"} onClick={() => setTool("bucket")}><Art markup={BUCKET} className="ui-icon" /></ChunkyButton>}
          <ChunkyButton label="Rubber" icon="erase" aria-pressed={tool === "eraser"} onClick={() => setTool("eraser")} />
          {BRUSHES.map((b, i) => (
            <ChunkyButton key={b} label={["Small", "Medium", "Large"][i]} aria-pressed={size === i} className="brush-size" onClick={() => setSize(i)}>
              <i style={{ width: 10 + i * 13, height: 10 + i * 13 }} />
            </ChunkyButton>
          ))}
        </div>
        <span className="grow" />
        <ChunkyButton label="Undo" icon="undo" disabled={!art.canUndo} onClick={art.undo} />
        <ChunkyButton label="Zoom out" icon="minus" disabled={zoom.view.k <= 1} onClick={() => zoom.zoomBy(1 / 1.6)} />
        <ChunkyButton label="Zoom in" icon="plus" disabled={zoom.view.k >= 6} onClick={() => zoom.zoomBy(1.6)} />
        <ChunkyButton label="Finished" icon="check" colour="var(--success)" disabled={blank || saving} onClick={() => void finish()} />
      </header>
      <div className="paint-body">
        <div className="easel">
          <svg ref={zoom.svg} viewBox={viewBoxOf(zoom.view)} {...zoom.handlers} data-testid="picture">
            <rect data-region="0" width="480" height="360" fill={fills[0] ?? "#fff"} />
            {picture.regions.map((r) => <path key={r.id} data-region={r.id} d={r.path} fillRule="evenodd" fill={fills[r.id] ?? "#fff"} />)}
            <g pointerEvents="none">
              <g dangerouslySetInnerHTML={{ __html: strokes.map(strokeArt).join("") }} />
              <path ref={livePath} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <g fill="none" stroke={INK} strokeWidth="2.4" strokeLinejoin="round">{picture.regions.map((r) => <path key={r.id} d={r.path} />)}</g>
              <g dangerouslySetInnerHTML={{ __html: picture.details }} />
            </g>
          </svg>
        </div>
        <div className="pots free-pots">
          <SwatchGrid colours={PAINTS} selected={colour.id} onPick={(c) => { setColour(c); if (tool === "eraser") setTool("brush"); }} />
        </div>
      </div>
    </main>
  );
}
