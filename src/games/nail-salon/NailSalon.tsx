import { type PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { icon } from "../../shared/art/icons";
import { darken, group, lighten } from "../../shared/art/svg";
import { playSfx } from "../../shared/audio/audio";
import { readLocal, removeLocal, writeLocal } from "../../shared/storage/storage";
import type { ColourSwatch, DrawerId, GameProps, StickerPlacement } from "../../shared/types";
import { Art } from "../../shared/ui/Art";
import { ChunkyButton, UiIcon } from "../../shared/ui/Buttons";
import { Sparkles } from "../../shared/ui/Sparkles";
import { CreationShelf, StageShow, useUndoable } from "../../shared/ui/Salon";
import { Choice, SidePanel } from "../../shared/ui/SidePanel";
import { PictureButton, Stage, useStageSize } from "../../shared/ui/Stage";
import { svgPoint } from "../../shared/ui/svgPoint";
import { usePinch } from "../../shared/ui/usePinch";
import { NAIL_COLOURS, nailHex } from "./data/colours";
import { NAIL_PATTERNS, nailPattern } from "./data/patterns";
import { NAIL_STICKERS } from "./data/stickers";
import { FINGERS, HAND_ART, HAND_VIEWBOX, handPicture, NAIL_PATHS, NAIL_SHAPES, type NailDesign, type NailSet, type NailStyle, nailMarkup, nailTransform, toNail, plainNail, plainSet, showSet, stickerMarkup } from "./hand";
import { saveDesign } from "./shelf";
import "./nails.css";

interface Draft {
  nails: NailSet;
  editing?: { id: string; createdAt: string };
}
const DRAFT_KEY = "nail-draft";
const NAIL_BOX = "-52 -70 104 156";
const nailPicture = (nail: NailStyle, uid: string) => nailMarkup(nail, uid);

/** The five nails and fingertips in the approved picture. They fill whatever room the buttons leave. */
const NAILS = { x: 292, y: 72, w: 396, h: 372 };

/** A polish bottle, painted like the ones in the approved picture. */
function bottle({ id, hex, glitter }: ColourSwatch): string {
  const [dark, light] = [darken(hex, 0.38), lighten(hex, 0.42)];
  const shade = (n: string, a: string, b: string, c: string) => `<linearGradient id="b${n}-${id}"><stop stop-color="${a}"/><stop offset=".3" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const dots = glitter ? Array.from({ length: 26 }, (_, i) => `<circle cx="${8 + ((i * 17) % 29)}" cy="${36 + ((i * 11) % 34)}" r="${0.7 + (i % 3) * 0.35}" fill="${i % 2 ? "#fff" : light}"/>`).join("") : "";
  return `${shade("c", darken(hex, 0.12), lighten(hex, 0.16), darken(hex, 0.24))}${shade("g", lighten(hex, 0.12), hex, darken(hex, 0.16))}<g stroke="${dark}" stroke-width="1.3" stroke-linejoin="round"><path d="M1 40Q1 32.500 9 32.500H35Q43 32.500 43 40V65Q43 74 34 74H10Q1 74 1 65Z" fill="${lighten(hex, 0.3)}"/><path d="M9.500 3Q9.500 1 13 1H31Q34.500 1 34.500 3L35.500 31Q35.500 33.500 32 33.500H12Q8.500 33.500 8.500 31Z" fill="url(#bc-${id})"/></g><path d="M4 41Q4 35.500 10 35.500H34Q40 35.500 40 41V62Q40 69.500 32 69.500H12Q4 69.500 4 62Z" fill="url(#bg-${id})"/>${dots}<path d="M8 40Q8 38 11 38H16L11 42L10.500 58Q8 56 8 50Z" fill="#fff" opacity=".6"/><path d="M13 5L13 29" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/><ellipse cx="22" cy="3" rx="11" ry="1.500" fill="#fff" opacity=".25"/>`;
}
const BOTTLES = NAIL_COLOURS.map((c) => ({ colour: c, art: bottle(c) }));

function BottleGrid({ selected, onPick }: { selected?: string; onPick: (c: ColourSwatch) => void }) {
  return (
    <div className="bottles">
      {BOTTLES.map(({ colour, art }) => (
        <button key={colour.id} type="button" className="swatch" aria-label={colour.id.replaceAll("-", " ")} aria-pressed={selected === colour.id} onClick={() => { playSfx("tap"); onPick(colour); }}>
          <Art markup={art} viewBox="-1 -1 46 78" />
        </button>
      ))}
    </div>
  );
}

export default function NailSalon({ goHome }: GameProps) {
  const [start] = useState<Draft>(() => readLocal<Draft>(DRAFT_KEY, { nails: showSet() }));
  const nails = useUndoable<NailSet>(() => start.nails);
  const [editing, setEditing] = useState(start.editing);
  const [selected, setSelected] = useState(2);
  const size = useStageSize();
  const [drawer, setDrawer] = useState<DrawerId | null>(null);
  const [patternStep, setPatternStep] = useState<"choose" | "colour">("choose");
  const [slot, setSlot] = useState(0);
  const [activeSticker, setActiveSticker] = useState<number | null>(null);
  const [filing, setFiling] = useState(0);
  const [view, setView] = useState<"salon" | "catwalk" | "shelf">("salon");
  const drag = useRef<{ index: number; dx: number; dy: number; moved: boolean } | null>(null);
  const hand = useRef<SVGSVGElement>(null);
  const nail = nails.value[selected];

  useEffect(() => void writeLocal(DRAFT_KEY, { nails: nails.value, editing }), [nails.value, editing]);

  const update = (now: NailSet, patch: (n: NailStyle) => NailStyle) => now.map((n, i) => (i === selected ? patch(n) : n)) as NailSet;
  const style = (patch: Partial<NailStyle>) => nails.change((now) => update(now, (n) => ({ ...n, ...patch })));
  const toggleDrawer = (id: DrawerId) => {
    setDrawer((open) => (open === id ? null : id));
    setPatternStep("choose");
    setSlot(0);
    setActiveSticker(null);
  };
  const selectNail = (index: number) => {
    if (index === selected) return;
    playSfx("tap");
    setSelected(index);
    setActiveSticker(null);
    setSlot(0);
    setPatternStep("choose");
  };
  /** Everything is chosen in one tap; then the drawer folds away so the nails are the star again. */
  const close = () => {
    setDrawer(null);
    setPatternStep("choose");
  };
  const undo = () => {
    setActiveSticker(null);
    nails.undo();
  };

  // ----- stickers -----
  const local = (event: ReactPointerEvent) => toNail(FINGERS[selected], svgPoint(hand.current!, { x: event.clientX, y: event.clientY }));
  const editSticker = (index: number, patch: (s: StickerPlacement) => StickerPlacement) => (now: NailSet) => update(now, (n) => ({ ...n, stickers: n.stickers.map((s, i) => (i === index ? patch(s) : s)) }));
  const addSticker = (stickerId: string) => {
    const count = nail.stickers.length;
    nails.change((now) => update(now, (n) => ({ ...n, stickers: [...n.stickers, { stickerId, x: [0, -10, 10, 0][count % 4], y: [22, 0, 46, 56][count % 4], scale: 1.2, rotation: 0 }] })));
    setActiveSticker(count);
    close();
    playSfx("sparkle");
  };
  const stickerDown = (event: ReactPointerEvent<SVGGElement>, index: number) => {
    // A second finger means zooming, not moving a sticker.
    if (!event.isPrimary) return;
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

  const pinch = usePinch({ max: 3, pad: 260 });
  const panel = size.wide ? 600 : 386 + (size.width - 1152);
  /** All five nails, as big as the free space allows. They move aside for an open drawer. */
  const fit = useMemo(() => {
    const room = { left: 222, right: size.width - (drawer ? panel + 24 : size.wide ? 262 : 14), top: 14, bottom: size.wide ? 850 : 684 };
    const k = Math.min((room.right - room.left) / NAILS.w, (room.bottom - room.top) / NAILS.h);
    const left = (room.left + room.right) / 2 - (NAILS.x + NAILS.w / 2) * k;
    const top = (room.top + room.bottom) / 2 - (NAILS.y + NAILS.h / 2) * k;
    return `translate(${left}px, ${top}px) scale(${k})`;
  }, [drawer, panel, size.width, size.wide]);

  const startFresh = () => {
    removeLocal(DRAFT_KEY);
    nails.reset(plainSet());
    setEditing(undefined);
    setView("salon");
    close();
    setSelected(2);
  };

  if (view === "shelf")
    return (
      <CreationShelf<NailDesign>
        collection="nail-designs"
        title="Shop Shelf"
        itemName="Nail design"
        newArt={icon("polish")}
        draw={(design) => <Art markup={handPicture(design.nails, `d${design.id}`)} viewBox={HAND_VIEWBOX} />}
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
  const tool = (id: DrawerId, label: string, art: string, y: number, h: number) => <PictureButton label={label} art={art} x={21} y={y} w={186} h={h} aria-expanded={drawer === id} onClick={() => toggleDrawer(id)} />;
  return (
    <Stage size={size} className="nails">
      <h1 className="sr-only">Nail Salon</h1>
      <Sparkles seed={5} count={16} />
      <div ref={pinch.box} className="hand-view" style={{ width: size.width }} {...pinch.handlers} onClick={() => !pinch.slid.current && setActiveSticker(null)}>
       <div className="hand-pinch" style={pinch.style}>
        <div className="hand-zoom" style={{ transform: fit }}>
          <svg ref={hand} viewBox="0 0 1152 864" width={1152} height={864} role="img" aria-label="Cartoon hand" data-testid="hand">
            <g dangerouslySetInnerHTML={{ __html: HAND_ART }} />
            {FINGERS.map((f, i) => {
              const n = nails.value[i];
              const isSelected = i === selected;
              return (
                <g key={f.name} transform={nailTransform(f)} data-nail={i} aria-label={`${f.name} nail`} onClick={(e) => { e.stopPropagation(); if (!pinch.slid.current) selectNail(i); }}>
                  <rect x="-38" y="-46" width="76" height="136" rx="36" fill="transparent" />
                  {isSelected && <path d={NAIL_PATHS[n.shape]} transform={f.down ? "translate(0 44) scale(1 -1)" : undefined} className="nail-glow" />}
                  <g className="nail-art" dangerouslySetInnerHTML={{ __html: nailMarkup(n, `nail${i}`, f.down) }} />
                  {n.stickers.map((s, k) => (
                    <g key={k} className={isSelected ? "sticker live" : "sticker"} data-sticker={s.stickerId}
                      {...(isSelected && { onPointerDown: (e: ReactPointerEvent<SVGGElement>) => stickerDown(e, k), onPointerMove: stickerMove, onPointerUp: () => { drag.current = null; }, onPointerCancel: () => { drag.current = null; } })}
                    >
                      {isSelected && activeSticker === k && <circle cx={s.x} cy={s.y} r={22 * s.scale} className="sticker-ring" />}
                      <g dangerouslySetInnerHTML={{ __html: stickerMarkup(s) }} />
                    </g>
                  ))}
                  {isSelected && filing > 0 && <g key={filing} className="filing" dangerouslySetInnerHTML={{ __html: group(`translate(-30 ${f.down ? 60 : -78}) scale(.6)`, icon("nailfile")) }} />}
                </g>
              );
            })}
          </svg>
        </div>
       </div>
      </div>
      <PictureButton label="Home" art="home-nail" x={21} y={11} w={168} h={141} onClick={goHome} />
      {tool("colours", "Colours", "t-colours", 162, 143)}
      {tool("patterns", "Patterns", "t-patterns", 308, 126)}
      {tool("stickers", "Stickers", "t-stickers", 437, 121)}
      {tool("shapes", "Shapes", "t-shapes", 562, 122)}
      <PictureButton label="Erase" art="t-erase" x={21} y={695} w={223} h={149} sfx="swish" onClick={() => { setActiveSticker(null); setPatternStep("choose"); style(plainNail(nail.shape)); }} />
      <PictureButton label="Catwalk" art="t-catwalk" {...(size.wide ? { right: 13, y: 531 } : { x: 263, y: 695 })} w={233} h={149} onClick={() => { setActiveSticker(null); setView("catwalk"); }} />
      <PictureButton label="Shelf" art="t-shelf" {...(size.wide ? { right: 13, y: 695 } : { x: 512, y: 695 })} w={size.wide ? 233 : 214} h={149} onClick={() => setView("shelf")} />
      {nails.canUndo && <button type="button" className="round-tool lilac" aria-label="Undo" style={size.wide ? { right: 20, top: 24, width: 104, height: 104 } : { left: 204, top: 28 }} onClick={() => { playSfx("tap"); undo(); }}><UiIcon name="undo" /></button>}

      {pinch.view.k > 1 && <button type="button" className="round-tool lilac see-all" aria-label="See the whole hand" onClick={() => { playSfx("tap"); pinch.reset(); }}><UiIcon name="minus" /></button>}
      {pattern && nail.patternColours.length > 0 && !drawer && activeSticker === null && (
        <div className="pattern-dots" role="group" aria-label="Pattern colours">
          <Art markup={icon("makeupbrush")} className="ui-icon" />
          {nail.patternColours.map((c, i) => <button key={i} type="button" className="slot" aria-label={`Change pattern colour ${i + 1}`} style={{ background: nailHex(c) }} onClick={() => { playSfx("tap"); setSlot(i); setPatternStep("colour"); setDrawer("patterns"); }} />)}
        </div>
      )}
      {drawer === "colours" && (
        <SidePanel label="Colours" width={panel} onClose={close}>
          <BottleGrid selected={nail.baseColour} onPick={(c) => { style({ baseColour: c.id, glitter: Boolean(c.glitter) }); close(); }} />
        </SidePanel>
      )}
      {drawer === "patterns" && patternStep === "choose" && (
        <SidePanel label="Patterns" width={panel} onClose={close}>
          <div className="choice-grid tall">
            <Choice label="No pattern" selected={nail.pattern === "none"} viewBox={NAIL_BOX} art={nailPicture({ ...nail, pattern: "none", glitter: false, shape: "oval" }, "p-none")} onClick={() => { style({ pattern: "none", patternColours: [] }); close(); }} />
            {NAIL_PATTERNS.map((p) => (
              <Choice
                key={p.id}
                label={p.id.replaceAll("-", " ")}
                selected={nail.pattern === p.id}
                viewBox={NAIL_BOX}
                art={nailPicture({ ...nail, shape: "oval", glitter: false, pattern: p.id, patternColours: p.defaults }, `p-${p.id}`)}
                onClick={() => {
                  if (nail.pattern !== p.id) style({ pattern: p.id, patternColours: p.defaults });
                  setSlot(0);
                  close();
                }}
              />
            ))}
          </div>
        </SidePanel>
      )}
      {drawer === "patterns" && patternStep === "colour" && pattern && (
        <SidePanel
          label="Pattern"
          width={panel}
          onClose={close}
          head={
            <>
              <ChunkyButton label="All patterns" icon="back" onClick={() => setPatternStep("choose")} />
              {nail.patternColours.map((c, i) => (
                <button key={i} type="button" className="slot" aria-label={`Pattern colour ${i + 1}`} aria-pressed={slot === i} style={{ background: nailHex(c) }} onClick={() => { playSfx("tap"); setSlot(i); }} />
              ))}
            </>
          }
        >
          <BottleGrid selected={nail.patternColours[slot]} onPick={(c) => { style({ patternColours: nail.patternColours.map((old, i) => (i === slot ? c.id : old)) }); close(); }} />
        </SidePanel>
      )}
      {drawer === "stickers" && (
        <SidePanel label="Stickers" width={panel} onClose={close}>
          <div className="choice-grid">
            {NAIL_STICKERS.map((s) => <Choice key={s.id} label={s.id.replaceAll("-", " ")} art={s.art} onClick={() => addSticker(s.id)} />)}
          </div>
        </SidePanel>
      )}
      {drawer === "shapes" && (
        <SidePanel label="Shapes" width={panel} onClose={close}>
          <div className="choice-grid tall two">
            {NAIL_SHAPES.map((shape) => (
              <Choice
                key={shape}
                label={shape}
                selected={nail.shape === shape}
                viewBox={NAIL_BOX}
                art={nailPicture({ ...nail, shape }, `s-${shape}`)}
                onClick={() => {
                  close();
                  if (nail.shape === shape) return;
                  style({ shape });
                  setFiling((n) => n + 1);
                  playSfx("swish");
                }}
              />
            ))}
          </div>
        </SidePanel>
      )}
      {!drawer && activeSticker !== null && nail.stickers[activeSticker] && (
        <div className="sticker-tools" role="group" aria-label="Sticker tools">
          <ChunkyButton label="Smaller sticker" icon="minus" onClick={() => tweak((s) => ({ ...s, scale: Math.max(0.5, s.scale - 0.2) }))} />
          <ChunkyButton label="Bigger sticker" icon="plus" onClick={() => tweak((s) => ({ ...s, scale: Math.min(2.4, s.scale + 0.2) }))} />
          <ChunkyButton label="Turn sticker" icon="replay" onClick={() => tweak((s) => ({ ...s, rotation: (s.rotation + 30) % 360 }))} />
          <ChunkyButton label="Remove sticker" icon="trash" onClick={() => { nails.change((now) => update(now, (n) => ({ ...n, stickers: n.stickers.filter((_, i) => i !== activeSticker) }))); setActiveSticker(null); }} />
        </div>
      )}
      {view === "catwalk" && (
        <StageShow
          label="Catwalk"
          kind="catwalk"
          picture={<Art markup={handPicture(nails.value, "walk")} viewBox={HAND_VIEWBOX} />}
          durationMs={6000}
          onDone={() => {
            void saveDesign(nails.value, editing).then((design) => {
              setEditing({ id: design.id, createdAt: design.createdAt });
              setView("shelf");
            });
          }}
        />
      )}
    </Stage>
  );
}
