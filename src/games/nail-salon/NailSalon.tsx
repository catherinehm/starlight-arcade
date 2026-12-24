import { type PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { icon } from "../../shared/art/icons";
import { group, INK, path, rect } from "../../shared/art/svg";
import { playSfx } from "../../shared/audio/audio";
import { readLocal, removeLocal, writeLocal } from "../../shared/storage/storage";
import type { DrawerId, GameProps, StickerPlacement } from "../../shared/types";
import { ChunkyButton, HomeButton } from "../../shared/ui/Buttons";
import { Art } from "../../shared/ui/Art";
import { CreationShelf, OptionButton, ScrollDrawer, StageShow, SwatchGrid, ToolTile, useUndoable } from "../../shared/ui/Salon";
import { Sparkles } from "../../shared/ui/Sparkles";
import { NAIL_COLOURS, nailHex } from "./data/colours";
import { NAIL_PATTERNS, nailPattern } from "./data/patterns";
import { NAIL_STICKERS } from "./data/stickers";
import { FINGERS, HAND_MARKUP, HAND_VIEWBOX, NAIL_PATHS, NAIL_SHAPES, type NailDesign, type NailSet, type NailStyle, nailMarkup, nailTransform, plainNail, plainSet, stickerMarkup } from "./hand";
import { handImage, saveDesign } from "./shelf";
import "./nails.css";

interface Draft {
  nails: NailSet;
  editing?: { id: string; createdAt: string };
}
const DRAFT_KEY = "nail-draft";
const NAIL_BOX = "-52 -70 104 156";
const nailPicture = (nail: NailStyle, uid: string) => nailMarkup(nail, uid);
const CATWALK_ART = `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${path("M36 40H64L94 94H6Z", "#C3B6EE")}</g>` + group("translate(22 0) scale(.56)", icon("star", { mood: "joy" }));
const SHELF_ART = `<g stroke="${INK}" stroke-width="4">${rect(4, 44, 92, 10, 3, "#C99B73")}${rect(4, 88, 92, 10, 3, "#C99B73")}</g>` + group("translate(8 4) scale(.4)", icon("polish")) + group("translate(52 4) scale(.4)", icon("polish", { colour: "#5FC9C3" })) + group("translate(30 48) scale(.4)", icon("polish", { colour: "#9C86D9" }));

export default function NailSalon({ goHome }: GameProps) {
  const [start] = useState<Draft>(() => readLocal<Draft>(DRAFT_KEY, { nails: plainSet() }));
  const nails = useUndoable<NailSet>(() => start.nails);
  const [editing, setEditing] = useState(start.editing);
  const [selected, setSelected] = useState(2);
  const [drawer, setDrawer] = useState<DrawerId>("colours");
  const [patternStep, setPatternStep] = useState<"choose" | "colour">("choose");
  const [slot, setSlot] = useState(0);
  const [activeSticker, setActiveSticker] = useState<number | null>(null);
  const [filing, setFiling] = useState(0);
  const [view, setView] = useState<"salon" | "catwalk" | "shelf">("salon");
  const drag = useRef<{ index: number; dx: number; dy: number; moved: boolean } | null>(null);
  const nailRef = useRef<SVGGElement>(null);
  const nail = nails.value[selected];

  useEffect(() => void writeLocal(DRAFT_KEY, { nails: nails.value, editing }), [nails.value, editing]);

  const update = (now: NailSet, patch: (n: NailStyle) => NailStyle) => now.map((n, i) => (i === selected ? patch(n) : n)) as NailSet;
  const style = (patch: Partial<NailStyle>) => nails.change((now) => update(now, (n) => ({ ...n, ...patch })));
  const toggleDrawer = (id: DrawerId) => {
    setDrawer((open) => (open === id ? null : id));
    setPatternStep(id === "patterns" && nail.pattern !== "none" ? "colour" : "choose");
    setSlot(0);
    setActiveSticker(null);
  };
  const selectNail = (index: number) => {
    if (index === selected) return;
    playSfx("tap");
    setSelected(index);
    setActiveSticker(null);
    setSlot(0);
    setPatternStep(nails.value[index].pattern === "none" ? "choose" : "colour");
  };
  const undo = () => {
    setActiveSticker(null);
    nails.undo();
  };

  // ----- stickers -----
  const local = (event: ReactPointerEvent) => new DOMPoint(event.clientX, event.clientY).matrixTransform(nailRef.current!.getScreenCTM()!.inverse());
  const editSticker = (index: number, patch: (s: StickerPlacement) => StickerPlacement) => (now: NailSet) => update(now, (n) => ({ ...n, stickers: n.stickers.map((s, i) => (i === index ? patch(s) : s)) }));
  const addSticker = (stickerId: string) => {
    const count = nail.stickers.length;
    nails.change((now) => update(now, (n) => ({ ...n, stickers: [...n.stickers, { stickerId, x: [0, -10, 10, 0][count % 4], y: [20, -4, 46, 58][count % 4], scale: 1, rotation: 0 }] })));
    setActiveSticker(count);
    playSfx("sparkle");
  };
  const stickerDown = (event: ReactPointerEvent<SVGGElement>, index: number) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const p = local(event);
    const s = nail.stickers[index];
    drag.current = { index, dx: s.x - p.x, dy: s.y - p.y, moved: false };
    setActiveSticker(index);
  };
  const stickerMove = (event: ReactPointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d) return;
    const p = local(event);
    if (!d.moved) {
      d.moved = true;
      nails.mark();
    }
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
    nails.replace(editSticker(d.index, (s) => ({ ...s, x: clamp(p.x + d.dx, -30, 30), y: clamp(p.y + d.dy, -66, 74) })));
  };
  const tweak = (patch: (s: StickerPlacement) => StickerPlacement) => activeSticker !== null && nails.change(editSticker(activeSticker, patch));

  const zoom = useMemo(() => {
    if (drawer !== "stickers") return "translate(0px, 0px) scale(1)";
    const f = FINGERS[selected];
    const rad = (f.turn * Math.PI) / 180;
    const [cx, cy] = [f.x - 15 * Math.sin(rad), f.y + 15 * Math.cos(rad)];
    const k = 2.3;
    return `translate(${330 - cx * k}px, ${285 - cy * k}px) scale(${k})`;
  }, [drawer, selected]);

  const startFresh = () => {
    removeLocal(DRAFT_KEY);
    nails.reset(plainSet());
    setEditing(undefined);
    setView("salon");
    setDrawer("colours");
    setSelected(2);
  };

  if (view === "shelf")
    return (
      <CreationShelf<NailDesign>
        collection="nail-designs"
        title="Shop Shelf"
        itemName="Nail design"
        newArt={icon("polish")}
        goHome={goHome}
        onBack={() => setView("salon")}
        onNew={startFresh}
        onEdit={(design) => {
          nails.reset(design.nails);
          setEditing({ id: design.id, createdAt: design.createdAt });
          setActiveSticker(null);
          setView("salon");
        }}
      />
    );

  const pattern = nailPattern(nail.pattern);
  return (
    <main className="screen salon">
      <Sparkles seed={2} />
      <header className="topbar">
        <HomeButton onClick={goHome} />
        <h1 className="sr-only">Nail Salon</h1>
        <div className="nail-picker">
          {FINGERS.map((f, i) => (
            <button key={f.name} type="button" className="nail-chip" aria-label={`${f.name} nail`} aria-pressed={i === selected} onClick={() => selectNail(i)}>
              <Art markup={nailPicture(nails.value[i], `chip${i}`) + nails.value[i].stickers.map(stickerMarkup).join("")} viewBox={NAIL_BOX} />
            </button>
          ))}
        </div>
        <span className="grow" />
        <ChunkyButton label="Undo" icon="undo" disabled={!nails.canUndo} onClick={undo} />
        <ChunkyButton label="Erase" icon="erase" sfx="swish" onClick={() => { setActiveSticker(null); setPatternStep("choose"); style(plainNail(nail.shape)); }} />
      </header>
      <div className="salon-body">
        <div className="tool-column">
          <ToolTile label="Colours" art={icon("polish")} open={drawer === "colours"} onClick={() => toggleDrawer("colours")} />
          <ToolTile label="Patterns" art={group("translate(50 50) scale(.62) translate(0 -2)", nailPicture({ ...plainNail("oval"), baseColour: "bubblegum", pattern: "polka-dots", patternColours: ["snow-white"] }, "tile-p"))} open={drawer === "patterns"} onClick={() => toggleDrawer("patterns")} />
          <ToolTile label="Stickers" art={icon("unicorn")} open={drawer === "stickers"} onClick={() => toggleDrawer("stickers")} />
          <ToolTile label="Shapes" art={icon("nailfile")} open={drawer === "shapes"} onClick={() => toggleDrawer("shapes")} />
        </div>
        {drawer === "colours" && (
          <ScrollDrawer
            label="Colours"
            header={
              <ChunkyButton label="Glitter" aria-pressed={nail.glitter} sfx="sparkle" onClick={() => style({ glitter: !nail.glitter })}>
                <Art markup={icon("sparkle")} className="ui-icon" />
                Glitter
              </ChunkyButton>
            }
          >
            <SwatchGrid colours={NAIL_COLOURS} selected={nail.baseColour} onPick={(c) => style({ baseColour: c.id, ...(c.glitter && { glitter: true }) })} />
          </ScrollDrawer>
        )}
        {drawer === "patterns" && patternStep === "choose" && (
          <ScrollDrawer label="Patterns">
            <div className="options tall">
              <OptionButton label="No pattern" selected={nail.pattern === "none"} viewBox={NAIL_BOX} art={nailPicture({ ...nail, pattern: "none", glitter: false, shape: "oval" }, "p-none")} onClick={() => style({ pattern: "none", patternColours: [] })} />
              {NAIL_PATTERNS.map((p) => (
                <OptionButton
                  key={p.id}
                  label={p.id.replaceAll("-", " ")}
                  selected={nail.pattern === p.id}
                  viewBox={NAIL_BOX}
                  art={nailPicture({ ...nail, shape: "oval", glitter: false, pattern: p.id, patternColours: p.defaults }, `p-${p.id}`)}
                  onClick={() => {
                    if (nail.pattern !== p.id) style({ pattern: p.id, patternColours: p.defaults });
                    setSlot(0);
                    setPatternStep("colour");
                  }}
                />
              ))}
            </div>
          </ScrollDrawer>
        )}
        {drawer === "patterns" && patternStep === "colour" && pattern && (
          <ScrollDrawer
            label="Pattern colours"
            header={
              <>
                <ChunkyButton label="All patterns" icon="back" onClick={() => setPatternStep("choose")} />
                {nail.patternColours.map((c, i) => (
                  <button key={i} type="button" className="slot" aria-label={`Pattern colour ${i + 1}`} aria-pressed={slot === i} style={{ background: nailHex(c) }} onClick={() => { playSfx("tap"); setSlot(i); }} />
                ))}
              </>
            }
          >
            <SwatchGrid colours={NAIL_COLOURS} selected={nail.patternColours[slot]} onPick={(c) => style({ patternColours: nail.patternColours.map((old, i) => (i === slot ? c.id : old)) })} />
          </ScrollDrawer>
        )}
        {drawer === "stickers" && (
          <ScrollDrawer label="Stickers">
            <div className="options">
              {NAIL_STICKERS.map((s) => (
                <OptionButton key={s.id} label={s.id.replaceAll("-", " ")} art={s.art} onClick={() => addSticker(s.id)} />
              ))}
            </div>
          </ScrollDrawer>
        )}
        {drawer === "shapes" && (
          <ScrollDrawer label="Shapes">
            <div className="options tall two">
              {NAIL_SHAPES.map((shape) => (
                <OptionButton
                  key={shape}
                  label={shape}
                  selected={nail.shape === shape}
                  viewBox={NAIL_BOX}
                  art={nailPicture({ ...nail, shape }, `s-${shape}`)}
                  onClick={() => {
                    if (nail.shape === shape) return;
                    style({ shape });
                    setFiling((n) => n + 1);
                    playSfx("swish");
                  }}
                />
              ))}
            </div>
          </ScrollDrawer>
        )}
        <div className="salon-stage" onPointerDown={() => setActiveSticker(null)}>
          <svg viewBox={HAND_VIEWBOX} role="img" aria-label="Cartoon hand">
            <g className="hand-zoom" style={{ transform: zoom }}>
              <g data-testid="hand" dangerouslySetInnerHTML={{ __html: HAND_MARKUP }} />
              {FINGERS.map((f, i) => {
                const n = nails.value[i];
                const isSelected = i === selected;
                return (
                  <g key={f.name} ref={isSelected ? nailRef : undefined} transform={nailTransform(f)} data-nail={i} onClick={() => selectNail(i)}>
                    <rect x="-46" y="-80" width="92" height="180" rx="40" fill="transparent" />
                    {isSelected && <path d={NAIL_PATHS[n.shape]} className="nail-glow" />}
                    <g className="nail-art" dangerouslySetInnerHTML={{ __html: nailMarkup(n, `nail${i}`) }} />
                    {n.stickers.map((s, k) => (
                      <g key={k} className={isSelected && drawer === "stickers" ? "sticker live" : "sticker"} data-sticker={s.stickerId}
                        {...(isSelected && drawer === "stickers" && { onPointerDown: (e: ReactPointerEvent<SVGGElement>) => stickerDown(e, k), onPointerMove: stickerMove, onPointerUp: () => { drag.current = null; }, onPointerCancel: () => { drag.current = null; } })}
                      >
                        {isSelected && activeSticker === k && <circle cx={s.x} cy={s.y} r={22 * s.scale} className="sticker-ring" />}
                        <g dangerouslySetInnerHTML={{ __html: stickerMarkup(s) }} />
                      </g>
                    ))}
                    {isSelected && filing > 0 && <g key={filing} className="filing" dangerouslySetInnerHTML={{ __html: group("translate(-30 -78) scale(.6)", icon("nailfile")) }} />}
                  </g>
                );
              })}
            </g>
          </svg>
          {activeSticker !== null && nail.stickers[activeSticker] && (
            <div className="stage-tools" onPointerDown={(e) => e.stopPropagation()}>
              <ChunkyButton label="Smaller sticker" icon="minus" onClick={() => tweak((s) => ({ ...s, scale: Math.max(0.5, s.scale - 0.2) }))} />
              <ChunkyButton label="Bigger sticker" icon="plus" onClick={() => tweak((s) => ({ ...s, scale: Math.min(2.2, s.scale + 0.2) }))} />
              <ChunkyButton label="Turn sticker" icon="replay" onClick={() => tweak((s) => ({ ...s, rotation: (s.rotation + 30) % 360 }))} />
              <ChunkyButton label="Remove sticker" icon="trash" onClick={() => { nails.change((now) => update(now, (n) => ({ ...n, stickers: n.stickers.filter((_, i) => i !== activeSticker) }))); setActiveSticker(null); }} />
            </div>
          )}
        </div>
        <div className="tool-column right">
          <ToolTile label="Shelf" art={SHELF_ART} open={false} onClick={() => setView("shelf")} />
          <ToolTile label="Catwalk" art={CATWALK_ART} open={false} onClick={() => { setActiveSticker(null); setView("catwalk"); }} />
        </div>
      </div>
      {view === "catwalk" && (
        <StageShow
          label="Catwalk"
          kind="catwalk"
          image={handImage(nails.value)}
          durationMs={6000}
          onDone={() => {
            void saveDesign(nails.value, editing).then((design) => {
              setEditing({ id: design.id, createdAt: design.createdAt });
              setView("shelf");
            });
          }}
        />
      )}
    </main>
  );
}
