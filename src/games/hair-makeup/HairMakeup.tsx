import { type PointerEvent as ReactPointerEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { designUrl } from "../../shared/art/design";
import { icon } from "../../shared/art/icons";
import { playSfx } from "../../shared/audio/audio";
import { readLocal, removeLocal, writeLocal } from "../../shared/storage/storage";
import type { ColourSwatch, DrawerId, GameProps } from "../../shared/types";
import { Art } from "../../shared/ui/Art";
import { ChunkyButton, UiIcon } from "../../shared/ui/Buttons";
import { CreationShelf, StageShow, useUndoable } from "../../shared/ui/Salon";
import { Choice, SlideScroll } from "../../shared/ui/SidePanel";
import { PictureButton, Stage, useStageSize } from "../../shared/ui/Stage";
import { CHARACTER_VIEWBOX, freshLook, type HairMakeupLook, type Look, NO_CHEEKS, NO_EYES, NO_LIPS, oneColour } from "./character";
import { ACCESSORIES, ACCESSORY_COLOURS, type Accessory, type AccessoryKind, accessoryArt, accessoryById, putOn, type Worn, wornTransform } from "./data/accessories";
import { type CharacterFace, faceById, FACES } from "./data/faces";
import { HAIR_COLOURS } from "./data/hairColours";
import { CUTS, HAIR_ZONES, HAIRSTYLES, type HairZone, hairstyleById } from "./data/hairstyles";
import { BLUSHES, CHEEK_STICKERS, type CheekMakeup, EYESHADOWS, type EyeMakeup, LINER_STYLES, LIP_COLOURS, type LipMakeup } from "./data/makeup";
import { svgPoint } from "../../shared/ui/svgPoint";
import { Girl, useCharacter } from "./Girl";
import { saveLook } from "./lookbook";
import { covers } from "./tints";
import "./hair.css";

interface Draft {
  look: Look | null;
  editing?: { id: string; createdAt: string };
}
type Section = HairZone | "all";
const DRAFT_KEY = "look-draft";
/** The section buttons on the scroll, with their painted pictures. */
const SECTIONS: [Section, label: string, art: string, short: string][] = [
  ["all", "All hair", "z-head", "All"], ["base", "Crown", "z-crown", "Crown"], ["bangs", "Fringe", "z-pink", "Fringe"], ["streaks", "Streaks", "z-tips", "Streak"], ["underlayer", "Underneath", "z-purple", "Under"], ["tips", "Tips", "z-bob", "Tips"],
];
/** Painted hair from front to back, for finding what a finger touched. */
const LAYERS: [layer: string, zone: HairZone][] = [["streaks", "streaks"], ["bangs", "bangs"], ["under", "underlayer"], ["tips", "tips"], ["base", "base"]];
const KINDS: [AccessoryKind, string][] = [["clips", "Clips"], ["hats", "Headwear"], ["glasses", "Glasses"]];
const TOOLS: [DrawerId, label: string, art: string, y: number][] = [
  ["hair-style", "Hair Style", "h-style", 146], ["hair-colour", "Hair Colour", "h-colour", 231], ["accessories", "Accessories", "", 316], ["eyes", "Eyes", "h-eyes", 401], ["cheeks", "Cheeks", "h-cheeks", 486], ["lips", "Lips", "h-lips", 571],
];
/** The approved picture shows the open tool in lilac and the others in teal. */
const pillArt = (art: string, open: boolean) => (art === "h-style" ? (open ? art : `${art}-off`) : open ? `${art}-on` : art);
const CLOSE = { eyes: "110 176 126 126", cheeks: "112 244 116 116", lips: "190 272 108 108" };

/** A dotted ring that shows which accessory is picked up. */
const ringOf = (id: string) => {
  const [x, y, w, h] = (accessoryById(id)?.box ?? "-40 -40 80 80").split(" ").map(Number);
  return { cx: x + w / 2, cy: y + h / 2, rx: w * 0.46, ry: h * 0.46 };
};
const Label = ({ children }: { children: ReactNode }) => <h2>{children}</h2>;

function Dots({ colours, selected, allowNone, onPick }: { colours: ColourSwatch[]; selected?: string; allowNone?: () => void; onPick: (c: ColourSwatch) => void }) {
  return (
    <div className="dots">
      {allowNone && <button type="button" className="swatch none" aria-label="No colour" aria-pressed={!selected} onClick={() => { playSfx("tap"); allowNone(); }} />}
      {colours.map((c) => (
        <button key={c.id} type="button" className="swatch" aria-label={c.id.replaceAll("-", " ")} aria-pressed={selected === c.id} onClick={() => { playSfx("tap"); onPick(c); }}>
          <i style={{ background: c.hex }} />
        </button>
      ))}
    </div>
  );
}

const NATURAL = Object.fromEntries(FACES.map((f) => [f.id, freshLook(f.id)]));
function Portrait({ face }: { face: CharacterFace }) {
  return face.portrait ? <img src={designUrl(face.portrait)} alt="" draggable={false} /> : <Girl look={NATURAL[face.id]} uid={`chip-${face.id}`} viewBox="50 -20 380 380" />;
}

export default function HairMakeup({ goHome }: GameProps) {
  const size = useStageSize();
  const [start] = useState<Draft>(() => readLocal<Draft>(DRAFT_KEY, { look: null }));
  const history = useUndoable<Look>(() => start.look ?? freshLook(FACES[0].id));
  const [editing, setEditing] = useState(start.editing);
  const [drawer, setDrawer] = useState<DrawerId>("hair-colour");
  const [section, setSection] = useState<Section>("all");
  const [view, setView] = useState<"salon" | "showcase" | "lookbook">("salon");
  const look = history.value;

  useEffect(() => {
    writeLocal(DRAFT_KEY, { look, editing });
  }, [look, editing]);

  const drawing = useCharacter(look, "main", undefined, true);
  const worn = look.accessories ?? [];
  const [active, setActive] = useState<number | null>(null);
  const girl = useRef<SVGSVGElement>(null);
  const drag = useRef<{ index: number; dx: number; dy: number; moved: boolean } | null>(null);
  const spot = (event: { clientX: number; clientY: number }) => svgPoint(girl.current!, { x: event.clientX, y: event.clientY });
  const setWorn = (list: Worn[]) => (l: Look): Look => ({ ...l, accessories: list });
  const tweak = (index: number, change: (w: Worn) => Worn) => (l: Look): Look => ({ ...l, accessories: (l.accessories ?? []).map((w, i) => (i === index ? change(w) : w)) });
  const wear = (item: Accessory) => {
    const next = putOn(worn, item.id);
    if (next === worn) return;
    history.change(setWorn(next));
    setActive(next.length - 1);
  };
  const open = (id: DrawerId) => {
    setDrawer(id);
    setActive(null);
  };
  const lift = (event: ReactPointerEvent<SVGGElement>, index: number) => {
    if (!event.isPrimary) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const at = spot(event);
    drag.current = { index, dx: worn[index].x - at.x, dy: worn[index].y - at.y, moved: false };
    setActive(index);
  };
  const carry = (event: ReactPointerEvent) => {
    const d = drag.current;
    if (!d || !event.isPrimary) return;
    const at = spot(event);
    const [x, y] = [Math.min(490, Math.max(0, at.x + d.dx)), Math.min(510, Math.max(-60, at.y + d.dy))];
    if (!d.moved) {
      if (Math.hypot(x - worn[d.index].x, y - worn[d.index].y) < 5) return;
      d.moved = true;
      history.mark();
    }
    history.replace(tweak(d.index, (w) => ({ ...w, x, y })));
  };
  const drop = () => { drag.current = null; };
  /** Touching her hair opens the colours for that very part of it. */
  const touchHair = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!event.isPrimary) return;
    if (active !== null) return setActive(null);
    const at = spot(event);
    const { cut } = hairstyleById(look.hairstyleId);
    const shown = (layer: string) => {
      if (cut === "long") return covers(layer, at.x, at.y);
      if (layer === "under" || layer === "tips") return false;
      return covers(layer, at.x, at.y) && document.createElement("canvas").getContext("2d")!.isPointInPath(new Path2D(CUTS[cut].clip), at.x, at.y);
    };
    const drawn = (event.target as Element).closest("[data-zone]")?.getAttribute("data-zone") as HairZone | undefined;
    const found = LAYERS.find(([layer]) => shown(layer))?.[1] ?? drawn;
    if (!found) return;
    playSfx("tap");
    setDrawer("hair-colour");
    setSection(found);
  };
  const eyes = (patch: Partial<EyeMakeup>) => history.change((l) => ({ ...l, makeup: { ...l.makeup, eyes: { ...l.makeup.eyes, ...patch } } }));
  const cheeks = (patch: Partial<CheekMakeup>) => history.change((l) => ({ ...l, makeup: { ...l.makeup, cheeks: { ...l.makeup.cheeks, ...patch } } }));
  const lips = (patch: Partial<LipMakeup>) => history.change((l) => ({ ...l, makeup: { ...l.makeup, lips: { ...l.makeup.lips, ...patch } } }));
  const colourHair = (id: string) => history.change((l) => ({ ...l, hairZones: section === "all" ? oneColour(id) : { ...l.hairZones, [section]: id } }));

  /** A new face keeps the styling, except hair still in its natural style and colour. */
  const changeFace = (faceId: string) =>
    history.change((l) => {
      const from = faceById(l.characterFaceId);
      const to = faceById(faceId);
      const natural = HAIR_ZONES.every((z) => l.hairZones[z] === from.hair[z]);
      return { ...l, characterFaceId: to.id, hairstyleId: natural && l.hairstyleId === from.hairstyleId ? to.hairstyleId : l.hairstyleId, hairZones: natural ? to.hair : l.hairZones };
    });

  /** One small picture per hairstyle, redrawn only when the face or colours change. */
  const styled = useMemo(() => Object.fromEntries(HAIRSTYLES.map((h) => [h.id, { ...look, accessories: [], hairstyleId: h.id }])), [look.characterFaceId, look.hairZones, look.makeup]);
  const erase = () => {
    const face = faceById(look.characterFaceId);
    setActive(null);
    if (drawer === "accessories") history.change(setWorn([]));
    else if (drawer === "hair-style") history.change((l) => ({ ...l, hairstyleId: face.hairstyleId }));
    else if (drawer === "hair-colour") history.change((l) => ({ ...l, hairZones: section === "all" ? face.hair : { ...l.hairZones, [section]: face.hair[section] } }));
    else if (drawer === "eyes") eyes({ ...NO_EYES, eyeshadowColour: undefined });
    else if (drawer === "cheeks") cheeks({ ...NO_CHEEKS, blushColour: undefined });
    else lips({ ...NO_LIPS, colour: undefined });
  };

  if (view === "lookbook")
    return (
      <CreationShelf<HairMakeupLook>
        collection="looks"
        title="Lookbook"
        itemName="Look"
        newArt={icon("makeupbrush")}
        draw={(saved) => <Girl look={saved} uid={`l${saved.id}`} viewBox={CHARACTER_VIEWBOX} />}
        goHome={goHome}
        onBack={() => setView("salon")}
        onNew={() => {
          removeLocal(DRAFT_KEY);
          history.reset(freshLook(look.characterFaceId));
          setActive(null);
          setEditing(undefined);
          setView("salon");
        }}
        onEdit={({ id, createdAt, thumbnailDataUrl: _unused, ...saved }) => {
          history.reset(saved);
          setActive(null);
          setEditing({ id, createdAt });
          setView("salon");
        }}
      />
    );

  const { eyes: eyeLook, cheeks: cheekLook, lips: lipLook } = look.makeup;
  const preview = (patch: Partial<Look["makeup"]>, uid: string, viewBox: string) => <Girl look={{ ...look, makeup: { ...look.makeup, ...patch } }} uid={uid} viewBox={viewBox} part="face" />;
  const held = active === null ? undefined : worn[active];
  // On wider iPads the girl moves towards the middle and the scroll grows.
  const spare = Math.max(0, size.width - 1152);
  const shift = spare * 0.42;
  const panel = 414 + spare * 0.5;
  const lower = { right: 32 + spare * 0.2 };
  return (
    <Stage size={size} className="hair" backdrop="plate-hair">
      <h1 className="sr-only">Hair & Makeup</h1>
      <div className="girl" style={{ left: 278 + shift }}>
        <svg ref={girl} viewBox={CHARACTER_VIEWBOX} role="img" aria-label="Your character" data-testid="character" onPointerDown={touchHair}>
          <g dangerouslySetInnerHTML={{ __html: drawing }} />
          {worn.map((w, i) => (
            <g key={i} className="worn" data-accessory={w.id} transform={wornTransform(w)} onPointerDown={(e) => lift(e, i)} onPointerMove={carry} onPointerUp={drop} onPointerCancel={drop}>
              {active === i && <ellipse {...ringOf(w.id)} className="worn-ring" />}
              <g dangerouslySetInnerHTML={{ __html: accessoryArt(w.id, w.colour) }} />
            </g>
          ))}
        </svg>
      </div>
      <PictureButton label="Home" art="home-hair" x={14} y={14} w={119} h={117} onClick={goHome} />
      <div className="face-row" style={{ left: 212 + shift * 0.6, width: 512 + spare * 0.3 }}>
        {FACES.map((f) => (
          <button key={f.id} type="button" className="face-chip" aria-label={`Face ${f.label}`} aria-pressed={f.id === look.characterFaceId} onClick={() => { playSfx("tap"); changeFace(f.id); }}>
            <span><Portrait face={f} /></span>
            {f.id === look.characterFaceId && <><img className="heart one" src={designUrl("star-heart")} alt="" /><img className="heart two" src={designUrl("star-heart")} alt="" /></>}
          </button>
        ))}
      </div>
      {TOOLS.map(([id, label, art, y]) => (
        <button key={id} type="button" className="pill" aria-label={label} aria-expanded={drawer === id} style={{ top: y }} onClick={() => { playSfx("tap"); open(id); }}>
          {art ? <img src={designUrl(pillArt(art, drawer === id))} alt="" draggable={false} /> : <span className="made-pill"><i><Art markup={icon("bow", { colour: "#8A63C9" })} /></i><b>{label}</b></span>}
        </button>
      ))}
      <PictureButton label="Erase" art="h-erase" x={23} y={656} w={271} h={80} sfx="swish" onClick={erase} />
      {history.canUndo && <button type="button" className="round-tool lilac" aria-label="Undo" style={{ left: 26, top: 752 }} onClick={() => { playSfx("tap"); setActive(null); history.undo(); }}><UiIcon name="undo" /></button>}
      <PictureButton label="Done" art="h-done" x={305 + shift} y={707} w={452} h={133} sfx="sparkle" onClick={() => { setActive(null); setView("showcase"); }} />

      <section className="scroll-panel drawer" aria-label={`${TOOLS.find(([id]) => id === drawer)?.[1]} drawer`} style={{ width: panel }}>
        <div className="paper" />
        <div className="roller"><img src={designUrl("roll-head")} alt="" /><span style={{ backgroundImage: `url(${designUrl("roll-head")})` }} /><img src={designUrl("roll-head")} alt="" /></div>
        <div className="scroll-inner">
          {drawer === "hair-colour" && (
            <>
              <div className="sections" role="group" aria-label="Section Picker">
                {SECTIONS.map(([id, label, art, short]) => (
                  <button key={id} type="button" aria-label={label} aria-pressed={section === id} onClick={() => { playSfx("tap"); setSection(id); }}><img src={designUrl(art)} alt="" draggable={false} /><span>{short}</span></button>
                ))}
              </div>
              <div className="scroll-area">
                <SlideScroll key="hair-colour"><Dots colours={HAIR_COLOURS} selected={section === "all" ? undefined : look.hairZones[section]} onPick={(c) => colourHair(c.id)} /></SlideScroll>
              </div>
            </>
          )}
          {drawer === "hair-style" && (
            <div className="scroll-area">
              <SlideScroll key="hair-style">
                <div className="choice-grid tall two">
                  {HAIRSTYLES.map((h) => (
                    <Choice key={h.id} label={h.label} selected={h.id === look.hairstyleId} onClick={() => history.change((l) => ({ ...l, hairstyleId: h.id }))}>
                      <Girl look={styled[h.id]} uid={`style-${h.id}`} viewBox={CHARACTER_VIEWBOX} />
                    </Choice>
                  ))}
                </div>
              </SlideScroll>
            </div>
          )}
          {drawer === "accessories" && (
            <div className="scroll-area">
              <SlideScroll key="accessories">
                {KINDS.map(([kind, title]) => (
                  <div key={kind}>
                    <Label>{title}</Label>
                    <div className="choice-grid tall square">
                      {ACCESSORIES.filter((a) => a.kind === kind).map((a) => (
                        <Choice key={a.id} label={a.label} selected={worn.some((w) => w.id === a.id)} viewBox={a.box} art={accessoryArt(a.id)} onClick={() => wear(a)} />
                      ))}
                    </div>
                  </div>
                ))}
              </SlideScroll>
            </div>
          )}
          {drawer === "eyes" && (
            <div className="scroll-area">
              <SlideScroll key="eyes">
                <Label>Eyeshadow</Label>
                <Dots colours={EYESHADOWS} selected={eyeLook.eyeshadowColour} allowNone={() => eyes({ eyeshadowColour: undefined })} onPick={(c) => eyes({ eyeshadowColour: c.id })} />
                <Label>Eyeliner</Label>
                <div className="choice-grid tall square">
                  {LINER_STYLES.map((linerStyle) => (
                    <Choice key={linerStyle} label={`Liner ${linerStyle.replace("-", " ")}`} selected={eyeLook.linerStyle === linerStyle} onClick={() => eyes({ linerStyle })}>{preview({ eyes: { ...eyeLook, linerStyle } }, `lin-${linerStyle}`, CLOSE.eyes)}</Choice>
                  ))}
                </div>
                <Label>Sparkle</Label>
                <div className="choice-grid tall square">
                  <Choice label="Eye shimmer" selected={eyeLook.shimmer} art={icon("sparkle", { colour: "#C3B6EE" })} onClick={() => eyes({ shimmer: !eyeLook.shimmer })} />
                  <Choice label="Eye sparkles" selected={eyeLook.sparkleAccents} art={icon("sparkle")} onClick={() => eyes({ sparkleAccents: !eyeLook.sparkleAccents })} />
                </div>
              </SlideScroll>
            </div>
          )}
          {drawer === "cheeks" && (
            <div className="scroll-area">
              <SlideScroll key="cheeks">
                <Label>Blush</Label>
                <Dots colours={BLUSHES} selected={cheekLook.blushColour} allowNone={() => cheeks({ blushColour: undefined })} onPick={(c) => cheeks({ blushColour: c.id })} />
                <Label>Stickers and shimmer</Label>
                <div className="choice-grid tall square">
                  <Choice label="No cheek sticker" selected={cheekLook.cheekStickers.length === 0} onClick={() => cheeks({ cheekStickers: [] })}>{preview({ cheeks: { ...cheekLook, cheekStickers: [] } }, "ch-none", CLOSE.cheeks)}</Choice>
                  <Choice label="Cheek shimmer" selected={cheekLook.shimmer} art={icon("sparkle")} onClick={() => cheeks({ shimmer: !cheekLook.shimmer })} />
                  {CHEEK_STICKERS.map((s) => (
                    <Choice key={s} label={`Cheek ${s}`} selected={cheekLook.cheekStickers[0]?.stickerId === s} art={icon(s)} onClick={() => cheeks({ cheekStickers: [0, 1].map(() => ({ stickerId: s, x: 0, y: 6, scale: 1, rotation: 0 })) })} />
                  ))}
                </div>
              </SlideScroll>
            </div>
          )}
          {drawer === "lips" && (
            <div className="scroll-area">
              <SlideScroll key="lips">
                <Label>Colour</Label>
                <Dots colours={LIP_COLOURS} selected={lipLook.colour} onPick={(c) => lips({ colour: c.id, finish: lipLook.finish === "none" ? "gloss" : lipLook.finish })} />
                <Label>Finish</Label>
                <div className="choice-grid tall square">
                  {(["none", "gloss", "lipstick"] as const).map((finish) => {
                    const next: LipMakeup = { ...lipLook, finish, colour: finish === "none" ? undefined : (lipLook.colour ?? "candy-pink") };
                    return <Choice key={finish} label={`Lips ${finish}`} selected={lipLook.finish === finish} onClick={() => lips(next)}>{preview({ lips: next }, `lip-${finish}`, CLOSE.lips)}</Choice>;
                  })}
                  <Choice label="Lip sparkle" selected={lipLook.sparkle} art={icon("sparkle")} onClick={() => lips({ sparkle: !lipLook.sparkle, ...(lipLook.finish === "none" && { finish: "gloss", colour: "candy-pink" }) })} />
                </div>
              </SlideScroll>
            </div>
          )}
        </div>
      </section>
      {held && active !== null && (
        <div className="worn-tools" role="group" aria-label="Accessory tools" style={{ left: 305 + shift }}>
          <div className="worn-row">
            <ChunkyButton label="Smaller" icon="minus" onClick={() => history.change(tweak(active, (w) => ({ ...w, scale: Math.max(0.5, w.scale - 0.15) })))} />
            <ChunkyButton label="Bigger" icon="plus" onClick={() => history.change(tweak(active, (w) => ({ ...w, scale: Math.min(2, w.scale + 0.15) })))} />
            <ChunkyButton label="Turn" icon="replay" onClick={() => history.change(tweak(active, (w) => ({ ...w, rotation: (w.rotation + 15) % 360 })))} />
            <ChunkyButton label="Remove" icon="trash" onClick={() => { history.change(setWorn(worn.filter((_, i) => i !== active))); setActive(null); }} />
          </div>
          <div className="worn-row colours">
            {ACCESSORY_COLOURS.map((c) => <button key={c} type="button" className="worn-colour" aria-label={`Accessory colour ${c}`} aria-pressed={(held.colour ?? accessoryById(held.id)?.colour) === c} onClick={() => { playSfx("tap"); history.change(tweak(active, (w) => ({ ...w, colour: c }))); }}><i style={{ background: c }} /></button>)}
          </div>
        </div>
      )}
      <PictureButton label="Showcase" art="h-showcase" right={lower.right - 5} y={582} w={354} h={116} sfx="sparkle" onClick={() => setView("showcase")} />
      <PictureButton label="Lookbook" art="h-lookbook" right={lower.right - 3} y={704} w={347} h={106} onClick={() => setView("lookbook")} />
      {view === "showcase" && (
        <StageShow
          label="Style Showcase"
          kind="showcase"
          picture={<Girl look={look} uid="show" viewBox={CHARACTER_VIEWBOX} />}
          durationMs={5000}
          onDone={() => {
            void saveLook(look, editing).then((saved) => {
              setEditing({ id: saved.id, createdAt: saved.createdAt });
              setView("lookbook");
            });
          }}
        />
      )}
    </Stage>
  );
}
