import { type ButtonHTMLAttributes, type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { DESIGN_HEIGHT, DESIGN_WIDTH, designUrl } from "../art/design";
import { playSfx, type Sfx } from "../audio/audio";
import "./stage.css";

export interface StageSize {
  /** Width in design units: 1152 on a 4:3 screen, more on a wider one. */
  width: number;
  scale: number;
}
function measure(): StageSize {
  const scale = Math.min(window.innerHeight / DESIGN_HEIGHT, window.innerWidth / DESIGN_WIDTH);
  return { scale, width: window.innerWidth / scale };
}
export function useStageSize(): StageSize {
  const [size, setSize] = useState(measure);
  useEffect(() => {
    const update = () => setSize(measure());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return size;
}

/** A full screen laid out in design units and scaled to fit. `centre` keeps the 1152-wide design in the middle. */
export function Stage({ size, plate, backdrop, behind, centre, className = "", children }: { size: StageSize; plate?: string; backdrop?: string; behind?: ReactNode; centre?: boolean; className?: string; children: ReactNode }) {
  const inner = centre ? DESIGN_WIDTH : size.width;
  return (
    <main className={`stage-screen ${centre ? "centred" : ""} ${className}`} style={backdrop ? { backgroundImage: `url(${designUrl(backdrop)})` } : undefined}>
      {plate && centre && size.width > DESIGN_WIDTH + 1 && ["left", "right"].map((side) => <div key={side} className={`stage-side ${side}`} style={{ backgroundImage: `url(${designUrl(plate)})`, width: ((size.width - DESIGN_WIDTH) / 2) * size.scale + 1 }} />)}
      {behind}
      <div className="stage" style={{ width: inner, height: DESIGN_HEIGHT, transform: `translate(-50%, -50%) scale(${size.scale})` }}>
        {plate && <img className="stage-plate" src={designUrl(plate)} alt="" draggable={false} />}
        {children}
      </div>
    </main>
  );
}

interface PictureButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  label: string;
  art: string;
  x?: number;
  /** Distance from the right edge, instead of x. */
  right?: number;
  y: number;
  w: number;
  h: number;
  sfx?: Sfx;
}
/** A button cut straight from the approved artwork. */
export function PictureButton({ label, art, x, right, y, w, h, sfx = "tap", className = "", style, onClick, ...rest }: PictureButtonProps) {
  const place: CSSProperties = { top: y, width: w, height: h, ...(right === undefined ? { left: x } : { right }) };
  return (
    <button type="button" aria-label={label} className={`picture-button ${className}`} style={{ ...place, ...style }} onClick={(event) => { playSfx(sfx); onClick?.(event); }} {...rest}>
      <img src={designUrl(art)} alt="" draggable={false} />
    </button>
  );
}
