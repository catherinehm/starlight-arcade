import { type ReactNode, useEffect, useRef, useState } from "react";
import { designUrl } from "../art/design";
import { playSfx } from "../audio/audio";
import { Art } from "./Art";
import { UiIcon } from "./Buttons";

/** Content that scrolls under a finger, with a painted slider that follows along. */
export function SlideScroll({ thumb, thumbHeight = 116, children, className = "" }: { thumb?: string; thumbHeight?: number; children: ReactNode; className?: string }) {
  const [at, setAt] = useState(0.17);
  const [moved, setMoved] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.scrollTo(0, 0); }, []);
  return (
    <>
      <div ref={box} className={`side-scroll drawer-scroll ${className}`} onScroll={(e) => {
        const d = e.currentTarget;
        setMoved(true);
        setAt(d.scrollTop / Math.max(1, d.scrollHeight - d.clientHeight));
      }}>{children}</div>
      <div className="scroll-track" aria-hidden="true">
        {thumb ? <img src={designUrl(thumb)} alt="" style={{ height: thumbHeight, top: `calc(${moved ? at : 0.17} * (100% - ${thumbHeight}px))` }} /> : <i style={{ top: `calc(${moved ? at : 0.4} * (100% - 34px))` }} />}
      </div>
    </>
  );
}

/** The teal drawer from the Nail Salon design. */
export function SidePanel({ label, width, head, onClose, children }: { label: string; width: number; head?: ReactNode; onClose?: () => void; children: ReactNode }) {
  return (
    <section className="side-panel drawer" aria-label={`${label} drawer`} style={{ width }}>
      <div className="side-panel-tab"><img src={designUrl("nail-head")} alt="" /><span>{label}</span></div>
      {onClose && <button type="button" className="round-tool lilac panel-close" aria-label="Close" onClick={() => { playSfx("tap"); onClose(); }}><UiIcon name="close" /></button>}
      <div className="side-panel-inner">
        {head && <div className="side-head">{head}</div>}
        <SlideScroll key={label} thumb="nail-slider">{children}</SlideScroll>
      </div>
    </section>
  );
}

export function Choice({ label, art, viewBox = "-3 -3 106 106", selected, onClick, children }: { label: string; art?: string; viewBox?: string; selected?: boolean; onClick: () => void; children?: ReactNode }) {
  return (
    <button type="button" className="choice option" aria-label={label} aria-pressed={Boolean(selected)} onClick={() => { playSfx("tap"); onClick(); }}>
      {children ?? <Art markup={art ?? ""} viewBox={viewBox} />}
    </button>
  );
}
