import { type ReactNode, useEffect, useMemo, useState } from "react";
import { designUrl } from "../../shared/art/design";
import { icon } from "../../shared/art/icons";
import { playSfx } from "../../shared/audio/audio";
import { readLocal, removeLocal, writeLocal } from "../../shared/storage/storage";
import type { ColourSwatch, DrawerId, GameProps } from "../../shared/types";
import { Art } from "../../shared/ui/Art";
import { UiIcon } from "../../shared/ui/Buttons";
import { CreationShelf, StageShow, useUndoable } from "../../shared/ui/Salon";
import { Choice, SlideScroll } from "../../shared/ui/SidePanel";
import { PictureButton, Stage, useStageSize } from "../../shared/ui/Stage";
import { CHARACTER_VIEWBOX, characterMarkup, freshLook, type HairMakeupLook, type Look, NO_CHEEKS, NO_EYES, NO_LIPS, oneColour } from "./character";
import { type CharacterFace, faceById, FACES } from "./data/faces";
import { HAIR_COLOURS } from "./data/hairColours";
import { HAIR_ZONES, HAIRSTYLES, type HairZone, hairstyleById } from "./data/hairstyles";
import { BLUSHES, CHEEK_STICKERS, type CheekMakeup, EYESHADOWS, type EyeMakeup, LINER_STYLES, LIP_COLOURS, type LipMakeup } from "./data/makeup";
import { saveLook } from "./lookbook";
import "./hair.css";

interface Draft {
  look: Look | null;
  editing?: { id: string; createdAt: string };
}
type Section = HairZone | "all";
const DRAFT_KEY = "look-draft";
/** The section buttons on the scroll, with their painted pictures. */
const SECTIONS: [Section, label: string, art: string][] = [
  ["all", "All hair", "z-head"], ["base", "Crown", "z-crown"], ["bangs", "Fringe", "z-pink"], ["streaks", "Streaks", "z-tips"], ["underlayer", "Underneath", "z-purple"], ["tips", "Tips", "z-bob"],
];
const TOOLS: [DrawerId, label: string, art: string, y: number][] = [
  ["hair-style", "Hair Style", "h-style", 203], ["hair-colour", "Hair Colour", "h-colour", 295], ["eyes", "Eyes", "h-eyes", 383], ["cheeks", "Cheeks", "h-cheeks", 470], ["lips", "Lips", "h-lips", 557],
];
/** The approved picture shows the open tool in lilac and the others in teal. */
const pillArt = (art: string, open: boolean) => (art === "h-style" ? (open ? art : `${art}-off`) : open ? `${art}-on` : art);
const CLOSE = { eyes: "110 176 126 126", cheeks: "112 244 116 116", lips: "190 272 108 108" };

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

function Portrait({ face }: { face: CharacterFace }) {
  return face.portrait ? <img src={designUrl(face.portrait)} alt="" draggable={false} /> : <Art markup={characterMarkup(freshLook(face.id), `chip-${face.id}`)} viewBox="50 -20 380 380" />;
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

  const drawing = useMemo(() => characterMarkup(look, "main"), [look]);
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

  const erase = () => {
    const face = faceById(look.characterFaceId);
    if (drawer === "hair-style") history.change((l) => ({ ...l, hairstyleId: face.hairstyleId }));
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
        draw={(saved) => <Art markup={characterMarkup(saved, `l${saved.id}`)} viewBox={CHARACTER_VIEWBOX} />}
        goHome={goHome}
        onBack={() => setView("salon")}
        onNew={() => {
          removeLocal(DRAFT_KEY);
          history.reset(freshLook(look.characterFaceId));
          setEditing(undefined);
          setView("salon");
        }}
        onEdit={({ id, createdAt, thumbnailDataUrl: _unused, ...saved }) => {
          history.reset(saved);
          setEditing({ id, createdAt });
          setView("salon");
        }}
      />
    );

  const { eyes: eyeLook, cheeks: cheekLook, lips: lipLook } = look.makeup;
  const preview = (patch: Partial<Look["makeup"]>, uid: string) => characterMarkup({ ...look, makeup: { ...look.makeup, ...patch } }, uid);
  // On wider iPads the girl moves towards the middle and the scroll grows.
  const spare = Math.max(0, size.width - 1152);
  const shift = spare * 0.42;
  const panel = 414 + spare * 0.5;
  const lower = { right: 32 + spare * 0.2 };
  return (
    <Stage size={size} className="hair" backdrop="plate-hair">
      <h1 className="sr-only">Hair & Makeup</h1>
      <div className="girl" style={{ left: 278 + shift }}>
        <svg viewBox={CHARACTER_VIEWBOX} role="img" aria-label="Your character" data-testid="character" dangerouslySetInnerHTML={{ __html: drawing }} />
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
        <button key={id} type="button" className="pill" aria-label={label} aria-expanded={drawer === id} style={{ top: y }} onClick={() => { playSfx("tap"); setDrawer(id); }}>
          <img src={designUrl(pillArt(art, drawer === id))} alt="" draggable={false} />
        </button>
      ))}
      <PictureButton label="Erase" art="h-erase" x={23} y={642} w={271} h={80} sfx="swish" onClick={erase} />
      {history.canUndo && <button type="button" className="round-tool lilac" aria-label="Undo" style={{ left: 26, top: 748 }} onClick={() => { playSfx("tap"); history.undo(); }}><UiIcon name="undo" /></button>}
      <PictureButton label="Done" art="h-done" x={305 + shift} y={707} w={452} h={133} sfx="sparkle" onClick={() => setView("showcase")} />

      <section className="scroll-panel drawer" aria-label={`${TOOLS.find(([id]) => id === drawer)?.[1]} drawer`} style={{ width: panel }}>
        <div className="paper" />
        <div className="roller"><img src={designUrl("roll-head")} alt="" /><span style={{ backgroundImage: `url(${designUrl("roll-head")})` }} /><img src={designUrl("roll-head")} alt="" /></div>
        <div className="scroll-inner">
          {drawer === "hair-colour" && (
            <>
              <div className="sections" role="group" aria-label="Section Picker">
                {SECTIONS.map(([id, label, art]) => (
                  <button key={id} type="button" aria-label={label} aria-pressed={section === id} onClick={() => { playSfx("tap"); setSection(id); }}><img src={designUrl(art)} alt="" draggable={false} /></button>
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
                    <Choice key={h.id} label={h.label} selected={h.id === look.hairstyleId} viewBox={CHARACTER_VIEWBOX} art={characterMarkup({ ...look, hairstyleId: h.id }, `style-${h.id}`)} onClick={() => history.change((l) => ({ ...l, hairstyleId: hairstyleById(h.id).id }))} />
                  ))}
                </div>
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
                    <Choice key={linerStyle} label={`Liner ${linerStyle.replace("-", " ")}`} selected={eyeLook.linerStyle === linerStyle} viewBox={CLOSE.eyes} art={preview({ eyes: { ...eyeLook, linerStyle } }, `lin-${linerStyle}`)} onClick={() => eyes({ linerStyle })} />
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
                  <Choice label="No cheek sticker" selected={cheekLook.cheekStickers.length === 0} viewBox={CLOSE.cheeks} art={preview({ cheeks: { ...cheekLook, cheekStickers: [] } }, "ch-none")} onClick={() => cheeks({ cheekStickers: [] })} />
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
                    return <Choice key={finish} label={`Lips ${finish}`} selected={lipLook.finish === finish} viewBox={CLOSE.lips} art={preview({ lips: next }, `lip-${finish}`)} onClick={() => lips(next)} />;
                  })}
                  <Choice label="Lip sparkle" selected={lipLook.sparkle} art={icon("sparkle")} onClick={() => lips({ sparkle: !lipLook.sparkle, ...(lipLook.finish === "none" && { finish: "gloss", colour: "candy-pink" }) })} />
                </div>
              </SlideScroll>
            </div>
          )}
        </div>
      </section>
      <PictureButton label="Showcase" art="h-showcase" right={lower.right - 5} y={582} w={354} h={116} sfx="sparkle" onClick={() => setView("showcase")} />
      <PictureButton label="Lookbook" art="h-lookbook" right={lower.right - 3} y={704} w={347} h={106} onClick={() => setView("lookbook")} />
      {view === "showcase" && (
        <StageShow
          label="Style Showcase"
          kind="showcase"
          picture={<Art markup={characterMarkup(look, "show")} viewBox={CHARACTER_VIEWBOX} />}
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
