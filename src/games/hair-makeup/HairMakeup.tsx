import { type ReactNode, useEffect, useMemo, useState } from "react";
import { icon } from "../../shared/art/icons";
import { UI_ICONS } from "../../shared/art/uiIcons";
import { group, INK, line, path, rect } from "../../shared/art/svg";
import { playSfx } from "../../shared/audio/audio";
import { readLocal, removeLocal, writeLocal } from "../../shared/storage/storage";
import type { DrawerId, GameProps } from "../../shared/types";
import { Art } from "../../shared/ui/Art";
import { ChunkyButton, HomeButton } from "../../shared/ui/Buttons";
import { CreationShelf, OptionButton, ScrollDrawer, StageShow, SwatchGrid, ToolTile, useUndoable } from "../../shared/ui/Salon";
import { Sparkles } from "../../shared/ui/Sparkles";
import { CHARACTER_VIEWBOX, characterMarkup, freshLook, type HairMakeupLook, type Look, NO_CHEEKS, NO_EYES, NO_LIPS, oneColour } from "./character";
import { faceById, FACES } from "./data/faces";
import { HAIR_COLOURS } from "./data/hairColours";
import { HAIR_ZONES, HAIRSTYLES, type HairZone, hairstyleById } from "./data/hairstyles";
import { BLUSHES, CHEEK_STICKERS, type CheekMakeup, EYESHADOWS, type EyeMakeup, LINER_STYLES, LIP_COLOURS, type LipMakeup } from "./data/makeup";
import { lookImage, saveLook } from "./lookbook";
import "./hair.css";

interface Draft {
  look: Look | null;
  editing?: { id: string; createdAt: string };
}
type Section = HairZone | "all";
const DRAFT_KEY = "look-draft";
const SECTION_LABELS: Record<Section, string> = { all: "All hair", base: "Crown", bangs: "Fringe", streaks: "Streaks", tips: "Tips", underlayer: "Underneath" };
const HEAD = "110 50 380 430";
const CLOSE = { eyes: "186 236 114 114", cheeks: "176 320 120 90", lips: "250 366 100 70" };

/** The same head with one section lit up. */
function sectionArt(section: Section): string {
  const look = freshLook("hana");
  const hairZones = section === "all" ? oneColour("hot-pink") : { ...oneColour("snow"), [section]: "hot-pink" };
  return characterMarkup({ ...look, hairstyleId: "layered-bob", hairZones }, `sec-${section}`);
}
const SECTION_ART = Object.fromEntries((["all", ...HAIR_ZONES] as Section[]).map((s) => [s, sectionArt(s)])) as Record<Section, string>;
const TOOL_ART = {
  face: characterMarkup(freshLook("mika"), "tool-face"),
  style: group("translate(2 8) scale(.92)", icon("hairbrush")),
  colour: group("translate(8 4) scale(.84)", icon("hairdryer")),
  eyes: `<g stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${path("M8 56Q50 6 92 56Q50 28 8 56Z", "#C3B6EE")}${path("M12 58Q50 22 88 58Q50 94 12 58Z", "#fff")}<circle cx="50" cy="58" r="17" fill="#5FC9C3"/><circle cx="50" cy="58" r="7" fill="${INK}"/><circle cx="44" cy="51" r="5" fill="#fff" stroke="none"/>${line("M12 56L2 44M24 42L18 28M76 42L82 28M88 56L98 44", INK, 5)}</g>`,
  cheeks: group("translate(4 4) scale(.92)", icon("makeupbrush")),
  lips: `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round">${path("M6 48Q30 20 42 26Q50 32 58 26Q70 20 94 48Q76 82 50 82T6 48Z", "#F07FA8")}${line("M8 48Q50 62 92 48", INK, 4)}${path("M36 68Q50 76 64 66", "none", 'stroke="#fff"')}</g>`,
  lookbook: `${icon("book")}`,
  done: `<g stroke="${INK}" stroke-width="4">${rect(6, 80, 88, 14, 6, "#9C86D9")}</g>` + group("translate(10 -2) scale(.8)", icon("star", { mood: "joy" })),
};

const Label = ({ children }: { children: ReactNode }) => <h2 className="drawer-label">{children}</h2>;

export default function HairMakeup({ goHome }: GameProps) {
  const [start] = useState<Draft>(() => readLocal<Draft>(DRAFT_KEY, { look: null }));
  const [chosen, setChosen] = useState(start.look !== null);
  const history = useUndoable<Look>(() => start.look ?? freshLook(FACES[0].id));
  const [editing, setEditing] = useState(start.editing);
  const [drawer, setDrawer] = useState<DrawerId>("hair-style");
  const [section, setSection] = useState<Section>("all");
  const [view, setView] = useState<"salon" | "showcase" | "lookbook">("salon");
  const look = history.value;

  useEffect(() => {
    if (chosen) writeLocal(DRAFT_KEY, { look, editing });
  }, [look, editing, chosen]);

  const drawing = useMemo(() => characterMarkup(look, "main"), [look]);
  const toggle = (id: DrawerId) => setDrawer((open) => (open === id ? null : id));
  const eyes = (patch: Partial<EyeMakeup>) => history.change((l) => ({ ...l, makeup: { ...l.makeup, eyes: { ...l.makeup.eyes, ...patch } } }));
  const cheeks = (patch: Partial<CheekMakeup>) => history.change((l) => ({ ...l, makeup: { ...l.makeup, cheeks: { ...l.makeup.cheeks, ...patch } } }));
  const lips = (patch: Partial<LipMakeup>) => history.change((l) => ({ ...l, makeup: { ...l.makeup, lips: { ...l.makeup.lips, ...patch } } }));
  const colourHair = (id: string) => history.change((l) => ({ ...l, hairZones: section === "all" ? oneColour(id) : { ...l.hairZones, [section]: id } }));

  /** A new face keeps the styling, except hair still in its natural style and colour. */
  const changeFace = (faceId: string) =>
    history.change((l) => {
      const from = faceById(l.characterFaceId);
      const to = faceById(faceId);
      const natural = HAIR_ZONES.every((z) => l.hairZones[z] === from.hairColour);
      return { ...l, characterFaceId: to.id, hairstyleId: natural && l.hairstyleId === from.hairstyleId ? to.hairstyleId : l.hairstyleId, hairZones: natural ? oneColour(to.hairColour) : l.hairZones };
    });

  const erase = () => {
    const face = faceById(look.characterFaceId);
    if (drawer === "hair-style") history.change((l) => ({ ...l, hairstyleId: face.hairstyleId }));
    else if (drawer === "hair-colour") colourHair(face.hairColour);
    else if (drawer === "eyes") eyes({ ...NO_EYES, eyeshadowColour: undefined });
    else if (drawer === "cheeks") cheeks({ ...NO_CHEEKS, blushColour: undefined });
    else if (drawer === "lips") lips({ ...NO_LIPS, colour: undefined });
    else history.change((l) => freshLook(l.characterFaceId));
  };

  const pickFirstFace = (faceId: string) => {
    playSfx("sparkle");
    history.reset(freshLook(faceId));
    setEditing(undefined);
    setDrawer("hair-style");
    setChosen(true);
  };

  if (view === "lookbook")
    return (
      <CreationShelf<HairMakeupLook>
        collection="looks"
        title="Lookbook"
        itemName="Look"
        newArt={icon("makeupbrush")}
        goHome={goHome}
        onBack={() => setView("salon")}
        onNew={() => {
          removeLocal(DRAFT_KEY);
          setChosen(false);
          setView("salon");
        }}
        onEdit={({ id, createdAt, thumbnailDataUrl: _unused, ...saved }) => {
          history.reset(saved);
          setEditing({ id, createdAt });
          setChosen(true);
          setView("salon");
        }}
      />
    );

  if (!chosen)
    return (
      <main className="screen">
        <Sparkles seed={5} />
        <header className="topbar">
          <HomeButton onClick={goHome} />
          <h1 className="banner">Hair & Makeup</h1>
          <span className="grow" />
          <ChunkyButton label="Lookbook" onClick={() => setView("lookbook")}>
            <Art markup={TOOL_ART.lookbook} className="ui-icon" />
          </ChunkyButton>
        </header>
        <div className="face-choice">
          {FACES.map((f) => (
            <button key={f.id} type="button" aria-label={f.label} onClick={() => pickFirstFace(f.id)}>
              <Art markup={characterMarkup(freshLook(f.id), `pick-${f.id}`)} viewBox="60 20 480 560" />
            </button>
          ))}
        </div>
      </main>
    );

  const { eyes: eyeLook, cheeks: cheekLook, lips: lipLook } = look.makeup;
  const preview = (patch: Partial<Look["makeup"]>, uid: string) => characterMarkup({ ...look, makeup: { ...look.makeup, ...patch } }, uid);
  return (
    <main className="screen salon">
      <Sparkles seed={5} />
      <header className="topbar">
        <HomeButton onClick={goHome} />
        <h1 className="sr-only">Hair & Makeup</h1>
        <div className="face-row">
          {FACES.map((f) => (
            <button key={f.id} type="button" className="face-chip" aria-label={`Face ${f.label}`} aria-pressed={f.id === look.characterFaceId} onClick={() => { playSfx("tap"); changeFace(f.id); }}>
              <Art markup={characterMarkup(freshLook(f.id), `chip-${f.id}`)} viewBox="150 130 300 330" />
            </button>
          ))}
        </div>
        <span className="grow" />
        <ChunkyButton label="Undo" icon="undo" disabled={!history.canUndo} onClick={history.undo} />
        <ChunkyButton label="Erase" icon="erase" sfx="swish" onClick={erase} />
      </header>
      <div className="salon-body">
        <div className="tool-column">
          <ToolTile label="Face" art={group("scale(.2) translate(-50 -70)", TOOL_ART.face)} open={drawer === "face"} onClick={() => toggle("face")} />
          <ToolTile label="Hair Style" art={TOOL_ART.style} open={drawer === "hair-style"} onClick={() => toggle("hair-style")} />
          <ToolTile label="Hair Colour" art={TOOL_ART.colour} open={drawer === "hair-colour"} onClick={() => toggle("hair-colour")} />
          <ToolTile label="Eyes" art={TOOL_ART.eyes} open={drawer === "eyes"} onClick={() => toggle("eyes")} />
          <ToolTile label="Cheeks" art={TOOL_ART.cheeks} open={drawer === "cheeks"} onClick={() => toggle("cheeks")} />
          <ToolTile label="Lips" art={TOOL_ART.lips} open={drawer === "lips"} onClick={() => toggle("lips")} />
        </div>
        {drawer === "face" && (
          <ScrollDrawer label="Face">
            <div className="options two">
              {FACES.map((f) => (
                <OptionButton key={f.id} label={f.label} selected={f.id === look.characterFaceId} viewBox={HEAD} art={characterMarkup({ ...look, characterFaceId: f.id }, `face-${f.id}`)} onClick={() => changeFace(f.id)} />
              ))}
            </div>
          </ScrollDrawer>
        )}
        {drawer === "hair-style" && (
          <ScrollDrawer label="Hair Style">
            <div className="options two">
              {HAIRSTYLES.map((h) => (
                <OptionButton key={h.id} label={h.label} selected={h.id === look.hairstyleId} viewBox={CHARACTER_VIEWBOX} art={characterMarkup({ ...look, hairstyleId: h.id }, `style-${h.id}`)} onClick={() => history.change((l) => ({ ...l, hairstyleId: hairstyleById(h.id).id }))} />
              ))}
            </div>
          </ScrollDrawer>
        )}
        {drawer === "hair-colour" && (
          <ScrollDrawer
            label="Hair Colour"
            header={
              <div className="sections" role="group" aria-label="Section Picker">
                {(["all", ...HAIR_ZONES] as Section[]).map((s) => (
                  <button key={s} type="button" aria-label={SECTION_LABELS[s]} aria-pressed={section === s} onClick={() => { playSfx("tap"); setSection(s); }}>
                    <Art markup={SECTION_ART[s]} viewBox="90 90 420 410" />
                    <span>{SECTION_LABELS[s]}</span>
                  </button>
                ))}
              </div>
            }
          >
            <SwatchGrid colours={HAIR_COLOURS} selected={section === "all" ? undefined : look.hairZones[section]} onPick={(c) => colourHair(c.id)} />
          </ScrollDrawer>
        )}
        {drawer === "eyes" && (
          <ScrollDrawer label="Eyes">
            <Label>Eyeliner</Label>
            <div className="options">
              {LINER_STYLES.map((linerStyle) => (
                <OptionButton key={linerStyle} label={`Liner ${linerStyle.replace("-", " ")}`} selected={eyeLook.linerStyle === linerStyle} viewBox={CLOSE.eyes} art={preview({ eyes: { ...eyeLook, linerStyle } }, `lin-${linerStyle}`)} onClick={() => eyes({ linerStyle })} />
              ))}
            </div>
            <Label>Sparkle</Label>
            <div className="options">
              <OptionButton label="Eye shimmer" selected={eyeLook.shimmer} art={icon("sparkle", { colour: "#C3B6EE" })} onClick={() => eyes({ shimmer: !eyeLook.shimmer })} />
              <OptionButton label="Eye sparkles" selected={eyeLook.sparkleAccents} art={icon("sparkle")} onClick={() => eyes({ sparkleAccents: !eyeLook.sparkleAccents })} />
            </div>
            <Label>Eyeshadow</Label>
            <SwatchGrid colours={EYESHADOWS} selected={eyeLook.eyeshadowColour} allowNone={() => eyes({ eyeshadowColour: undefined })} onPick={(c) => eyes({ eyeshadowColour: c.id })} />
          </ScrollDrawer>
        )}
        {drawer === "cheeks" && (
          <ScrollDrawer label="Cheeks">
            <Label>Blush</Label>
            <SwatchGrid colours={BLUSHES} selected={cheekLook.blushColour} allowNone={() => cheeks({ blushColour: undefined })} onPick={(c) => cheeks({ blushColour: c.id })} />
            <Label>Shimmer</Label>
            <div className="options">
              <OptionButton label="Cheek shimmer" selected={cheekLook.shimmer} art={icon("sparkle")} onClick={() => cheeks({ shimmer: !cheekLook.shimmer })} />
            </div>
            <Label>Cheek stickers</Label>
            <div className="options">
              <OptionButton label="No cheek sticker" selected={cheekLook.cheekStickers.length === 0} art={UI_ICONS.close} onClick={() => cheeks({ cheekStickers: [] })} />
              {CHEEK_STICKERS.map((s) => (
                <OptionButton key={s} label={`Cheek ${s}`} selected={cheekLook.cheekStickers[0]?.stickerId === s} art={icon(s)} onClick={() => cheeks({ cheekStickers: [230, 370].map((x) => ({ stickerId: s, x, y: 380, scale: 1, rotation: 0 })) })} />
              ))}
            </div>
          </ScrollDrawer>
        )}
        {drawer === "lips" && (
          <ScrollDrawer label="Lips">
            <Label>Finish</Label>
            <div className="options">
              {(["none", "gloss", "lipstick"] as const).map((finish) => {
                const next: LipMakeup = { ...lipLook, finish, colour: finish === "none" ? undefined : (lipLook.colour ?? "candy-pink") };
                return <OptionButton key={finish} label={`Lips ${finish}`} selected={lipLook.finish === finish} viewBox={CLOSE.lips} art={preview({ lips: next }, `lip-${finish}`)} onClick={() => lips(next)} />;
              })}
              <OptionButton label="Lip sparkle" selected={lipLook.sparkle} art={icon("sparkle")} onClick={() => lips({ sparkle: !lipLook.sparkle, ...(lipLook.finish === "none" && { finish: "gloss", colour: "candy-pink" }) })} />
            </div>
            <Label>Colour</Label>
            <SwatchGrid colours={LIP_COLOURS} selected={lipLook.colour} onPick={(c) => lips({ colour: c.id, finish: lipLook.finish === "none" ? "gloss" : lipLook.finish })} />
          </ScrollDrawer>
        )}
        <div className="salon-stage">
          <svg viewBox={CHARACTER_VIEWBOX} role="img" aria-label="Your character" data-testid="character" dangerouslySetInnerHTML={{ __html: drawing }} />
        </div>
        <div className="tool-column right">
          <ToolTile label="Lookbook" art={TOOL_ART.lookbook} open={false} onClick={() => setView("lookbook")} />
          <ToolTile label="Showcase" art={TOOL_ART.done} open={false} onClick={() => setView("showcase")} />
        </div>
      </div>
      {view === "showcase" && (
        <StageShow
          label="Style Showcase"
          kind="showcase"
          image={lookImage(look)}
          durationMs={5000}
          onDone={() => {
            void saveLook(look, editing).then((saved) => {
              setEditing({ id: saved.id, createdAt: saved.createdAt });
              setView("lookbook");
            });
          }}
        />
      )}
    </main>
  );
}
