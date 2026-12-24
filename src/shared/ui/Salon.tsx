import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import type { UiIconName } from "../art/uiIcons";
import { playSfx } from "../audio/audio";
import { type CollectionName, listItems } from "../storage/storage";
import type { ColourFamily, ColourSwatch } from "../types";
import { Art } from "./Art";
import { ChunkyButton, HomeButton } from "./Buttons";
import { Confetti, Sparkles } from "./Sparkles";
import "./salon.css";

/** One chunky tool. Tapping it opens its drawer; the parent keeps only one open. */
export function ToolTile({ label, art, open, onClick }: { label: string; art: string; open: boolean; onClick: () => void }) {
  return (
    <ChunkyButton label={label} aria-expanded={open} className="tool-tile" onClick={onClick}>
      <Art markup={art} viewBox="-3 -3 106 106" />
      <span>{label}</span>
    </ChunkyButton>
  );
}

export function ScrollDrawer({ label, header, children }: { label: string; header?: ReactNode; children: ReactNode }) {
  return (
    <section className="drawer" aria-label={`${label} drawer`}>
      {header && <div className="drawer-header">{header}</div>}
      <div className="drawer-scroll">{children}</div>
    </section>
  );
}

const FAMILY_ORDER: ColourFamily[] = ["pastel", "light", "bold", "neon", "dark", "metallic"];
const nameOf = (id: string) => id.replaceAll("-", " ");

export function SwatchGrid({ colours, selected, onPick, allowNone }: { colours: readonly ColourSwatch[]; selected?: string; onPick: (swatch: ColourSwatch) => void; allowNone?: () => void }) {
  return (
    <div className="swatches">
      {allowNone && (
        <button type="button" className="swatch none" aria-label="None" aria-pressed={!selected} onClick={() => { playSfx("tap"); allowNone(); }} />
      )}
      {FAMILY_ORDER.flatMap((family) => colours.filter((c) => c.family === family)).map((c) => (
        <button
          key={c.id}
          type="button"
          className={`swatch ${c.family} ${c.glitter ? "glitter" : ""}`}
          style={{ backgroundColor: c.hex }}
          aria-label={nameOf(c.id)}
          aria-pressed={selected === c.id}
          onClick={() => {
            playSfx("tap");
            onPick(c);
          }}
        />
      ))}
    </div>
  );
}

export function OptionButton({ label, art, viewBox = "-3 -3 106 106", selected, wide, onClick }: { label: string; art: string; viewBox?: string; selected?: boolean; wide?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className={`option ${wide ? "wide" : ""}`}
      aria-label={label}
      aria-pressed={Boolean(selected)}
      onClick={() => {
        playSfx("tap");
        onClick();
      }}
    >
      <Art markup={art} viewBox={viewBox} />
    </button>
  );
}

/** Current value plus undo. `replace` changes the value without adding an undo step (used while dragging). */
export function useUndoable<T>(initial: () => T) {
  const [value, setValue] = useState(initial);
  const [past, setPast] = useState<T[]>([]);
  const latest = useRef(value);
  const show = useCallback((next: T) => {
    latest.current = next;
    setValue(next);
  }, []);
  const change = useCallback((update: (now: T) => T) => {
    const before = latest.current;
    const next = update(before);
    if (next === before) return;
    setPast((p) => [...p.slice(-59), before]);
    show(next);
  }, [show]);
  const replace = useCallback((update: (now: T) => T) => show(update(latest.current)), [show]);
  const mark = useCallback(() => {
    const before = latest.current;
    setPast((p) => [...p.slice(-59), before]);
  }, []);
  const undo = useCallback(() => {
    setPast((p) => {
      if (p.length) show(p[p.length - 1]);
      return p.slice(0, -1);
    });
  }, [show]);
  const reset = useCallback((next: T) => {
    setPast([]);
    show(next);
  }, [show]);
  return { value, change, replace, mark, undo, reset, canUndo: past.length > 0 };
}

export interface SavedCreation {
  id: string;
  createdAt: string;
  thumbnailDataUrl: string;
}

/** The Shop Shelf and the Lookbook: every past creation, newest first. */
export function CreationShelf<T extends SavedCreation>({ collection, title, itemName, newArt, onEdit, onNew, onBack, goHome }: {
  collection: CollectionName;
  title: string;
  itemName: string;
  newArt: string;
  onEdit: (item: T) => void;
  onNew: () => void;
  onBack: () => void;
  goHome: () => void;
}) {
  const [items, setItems] = useState<T[]>();
  const [viewing, setViewing] = useState<T>();
  useEffect(() => {
    void listItems<T>(collection).then((all) => setItems(all.sort((a, b) => b.createdAt.localeCompare(a.createdAt))));
  }, [collection]);
  return (
    <main className="screen shelf-screen">
      <Sparkles seed={9} />
      <header className="topbar">
        <HomeButton onClick={goHome} />
        <ChunkyButton label="Back" icon="back" onClick={onBack} />
        <h1 className="banner">{title}</h1>
        <span className="grow" />
        <ChunkyButton label="New" colour="var(--success)" onClick={onNew}>
          <Art markup={newArt} viewBox="-3 -3 106 106" className="ui-icon" />
        </ChunkyButton>
      </header>
      <div className="shelves">
        {items?.map((item, i) => (
          <button key={item.id} type="button" className="shelf-item" aria-label={`${itemName} ${items.length - i}`} onClick={() => { playSfx("sparkle"); setViewing(item); }}>
            <img src={item.thumbnailDataUrl} alt="" draggable={false} />
          </button>
        ))}
        {items && Array.from({ length: Math.max(8 - items.length, (4 - (items.length % 4)) % 4) }, (_, i) => <span key={i} className="shelf-item empty" />)}
      </div>
      {viewing && (
        <div className="overlay" onClick={() => setViewing(undefined)}>
          <div className="panel shelf-view" role="dialog" aria-label={itemName} onClick={(e) => e.stopPropagation()}>
            <img src={viewing.thumbnailDataUrl} alt="" draggable={false} />
            <div className="panel-row">
              <ChunkyButton label="Close" icon="close" onClick={() => setViewing(undefined)} />
              <ChunkyButton label="Edit" className="panel-main" colour="var(--star)" onClick={() => onEdit(viewing)}>
                <Art markup={newArt} viewBox="-3 -3 106 106" className="ui-icon" />
              </ChunkyButton>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

/** A finished creation shows off on stage, then `onDone` runs (once). */
export function StageShow({ label, kind, image, durationMs, onDone }: { label: string; kind: "catwalk" | "showcase"; image: string; durationMs: number; onDone: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  const finished = useRef(false);
  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    done.current();
  }, []);
  useEffect(() => {
    playSfx("cheer");
    const again = setTimeout(() => playSfx("sparkle"), durationMs / 2);
    const id = setTimeout(finish, durationMs);
    return () => {
      clearTimeout(id);
      clearTimeout(again);
    };
  }, [durationMs, finish]);
  const skipIcon: UiIconName = "skip";
  return (
    <div className={`stage-show ${kind}`} role="dialog" aria-label={label}>
      <span className="beam left" />
      <span className="beam right" />
      <span className="runway" />
      <img src={image} alt="" className="star-turn" style={{ animationDuration: `${durationMs}ms` }} />
      <span className="curtain left" />
      <span className="curtain right" />
      <Sparkles count={34} seed={3} />
      <Confetti />
      <ChunkyButton label="Skip" icon={skipIcon} className="skip" onClick={finish} />
    </div>
  );
}
