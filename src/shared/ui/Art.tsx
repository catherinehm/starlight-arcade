import type { CSSProperties } from "react";
import { icon, type IconName, type IconOptions } from "../art/icons";

/** Renders trusted SVG markup built by our own art code. */
export function Art({ markup, viewBox = "0 0 100 100", className, style }: { markup: string; viewBox?: string; className?: string; style?: CSSProperties }) {
  return <svg className={className} style={style} viewBox={viewBox} aria-hidden="true" dangerouslySetInnerHTML={{ __html: markup }} />;
}

export function Icon({ name, colour, mood, className, style }: { name: IconName; className?: string; style?: CSSProperties } & IconOptions) {
  return <Art markup={icon(name, { colour, mood })} viewBox="-3 -3 106 106" className={className} style={style} />;
}
