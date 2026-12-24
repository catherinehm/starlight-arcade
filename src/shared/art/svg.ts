/** Tiny helpers for building flat, rounded cartoon SVG as strings. */
export const INK = "#4A3F66";

export function mix(a: string, b: string, t: number): string {
  const parse = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [parse(a), parse(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}
export const lighten = (c: string, t = 0.45) => mix(c, "#ffffff", t);
export const darken = (c: string, t = 0.22) => mix(c, INK, t);

export const circle = (x: number, y: number, r: number, fill: string, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
export const ellipse = (x: number, y: number, rx: number, ry: number, fill: string, extra = "") =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
export const path = (d: string, fill: string, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const rect = (x: number, y: number, w: number, h: number, rx: number, fill: string, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
export const line = (d: string, colour = INK, width = 3, extra = "") => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" ${extra}/>`;
export const group = (transform: string, body: string) => `<g transform="${transform}">${body}</g>`;
export const NS = 'stroke="none"';

export function starPath(cx: number, cy: number, outer: number, inner = outer * 0.52, points = 5): string {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI * i) / points - Math.PI / 2;
    d += `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  }
  return `${d}Z`;
}
export function heartPath(cx: number, cy: number, s: number): string {
  const f = (x: number, y: number) => `${(cx + x * s).toFixed(1)} ${(cy + y * s).toFixed(1)}`;
  return `M${f(0, 0.9)}C${f(-1.5, -0.1)} ${f(-0.9, -1.1)} ${f(0, -0.4)}C${f(0.9, -1.1)} ${f(1.5, -0.1)} ${f(0, 0.9)}Z`;
}
/** Four-pointed twinkle. */
export function twinklePath(cx: number, cy: number, r: number): string {
  return `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`;
}

export type Mood = "happy" | "joy" | "wink" | "sleepy" | "wow" | "cheeky";
export const MOODS: Mood[] = ["happy", "joy", "wink", "sleepy", "wow", "cheeky"];

/** A small kawaii face centred on x, y. */
export function face(x: number, y: number, s = 1, mood: Mood = "happy"): string {
  const eye = (ex: number) => circle(ex, 0, 4, INK, NS) + circle(ex + 1.4, -1.5, 1.4, "#fff", NS);
  const arc = (ex: number, up: boolean) => line(`M${ex - 4} ${up ? 1 : -1}Q${ex} ${up ? -5 : 4} ${ex + 4} ${up ? 1 : -1}`, INK, 2.6);
  const eyes = {
    happy: eye(-11) + eye(11),
    joy: arc(-11, true) + arc(11, true),
    wink: eye(-11) + arc(11, true),
    sleepy: arc(-11, false) + arc(11, false),
    wow: eye(-11) + eye(11),
    cheeky: eye(-11) + eye(11),
  }[mood];
  const mouth = {
    happy: line("M-4 5Q0 10 4 5", INK, 2.6),
    joy: path("M-5 4Q0 14 5 4Z", "#E8708F", `stroke="${INK}" stroke-width="2"`),
    wink: line("M-4 5Q0 10 4 5", INK, 2.6),
    sleepy: line("M-3 5Q0 8 3 5", INK, 2.6),
    wow: ellipse(0, 8, 3, 4, "#E8708F", `stroke="${INK}" stroke-width="2"`),
    cheeky: path("M-1 7Q3 16 6 6Z", "#F08BA8", NS) + line("M-6 5Q0 9 6 5", INK, 2.6),
  }[mood];
  return group(`translate(${x} ${y}) scale(${s})`, ellipse(-18, 7, 4.5, 3, "#F59AB5", NS) + ellipse(18, 7, 4.5, 3, "#F59AB5", NS) + eyes + mouth);
}

/** A deeper shade of the same colour, for outlines that match the painted artwork. */
export function edge(fill: string): string {
  const hex = fill.length === 4 ? `#${[...fill.slice(1)].map((h) => h + h).join("")}` : fill;
  return mix(mix(hex, "#000000", 0.36), "#6b5a92", 0.2);
}
const SHAPE = /<(path|circle|ellipse|rect)\b([^>]*?)\/>/g;
/** Gives flat shapes the soft, rounded look of the approved artwork: tinted outlines and a gentle glow. */
export function soften(markup: string): string {
  const used = new Set<string>();
  const body = markup.replace(SHAPE, (whole, tag: string, attrs: string) => {
    const fill = /\bfill="(#[0-9a-fA-F]{3,6})"/.exec(attrs)?.[1];
    if (!fill || fill.toLowerCase() === INK.toLowerCase()) return whole;
    const full = fill.length === 4 ? `#${[...fill.slice(1)].map((h) => h + h).join("")}` : fill;
    let next = attrs;
    if (next.includes(`stroke="${INK}"`)) next = next.replace(`stroke="${INK}"`, `stroke="${edge(full)}"`);
    else if (!/\bstroke="/.test(next)) next += ` stroke="${edge(full)}"`;
    if (!next.includes('stroke="none"')) {
      used.add(full.toLowerCase());
      next = next.replace(`fill="${fill}"`, `fill="url(#soft-${full.slice(1).toLowerCase()})"`);
    }
    return `<${tag}${next}/>`;
  });
  const glow = [...used].map((c) => `<radialGradient id="soft-${c.slice(1)}" cx=".36" cy=".26" r=".9"><stop stop-color="${mix(c, "#ffffff", 0.5)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${mix(mix(c, "#000000", 0.1), "#7a62b0", 0.14)}"/></radialGradient>`).join("");
  return glow + body;
}
