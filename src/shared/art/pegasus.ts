import { circle, darken, ellipse, INK, lighten, line, path, soften, twinklePath } from "./svg.ts";

export interface PegasusColours { coat?: string; mane?: string; mane2?: string; wing?: string; horn?: string }
export const PEGASUS_BOX = "0 0 200 160";

/** A winged unicorn flying to the right, in a 0 0 200 160 box. `flap` runs -1 (wing down) to 1 (wing up). */
export function pegasus({ coat = "#FFF8EE", mane = "#C3B6EE", mane2 = "#F6B8CC", wing = "#9FD3F2", horn = "#FFD66B" }: PegasusColours = {}, flap = 1): string {
  const shade = darken(coat, 0.14);
  const hoof = darken(mane, 0.2);
  return `<g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${soften(`
${path("M52 82C22 62 0 86 8 122C18 110 22 124 34 114C34 102 44 98 56 98Z", mane)}${path("M52 88C32 82 18 96 24 118C32 112 38 106 56 100Z", mane2)}
${path("M66 104L56 136L69 140L82 110Z", shade)}${path("M56 136L52 146L66 149L69 140Z", hoof)}${path("M120 106L138 132L148 124L136 98Z", shade)}${path("M138 132L146 142L156 132L148 124Z", hoof)}
${ellipse(94, 90, 47, 27, coat)}
${path("M56 98L36 124L46 134L78 112Z", coat)}${path("M36 124L27 132L38 142L46 134Z", hoof)}${path("M108 110L118 140L131 137L128 104Z", coat)}${path("M118 140L120 151L134 149L131 137Z", hoof)}
${path("M108 88C114 62 124 44 138 34L162 58C150 70 146 86 134 104Z", coat)}
${path("M148 18C130 12 114 24 118 40C104 44 100 58 107 68C98 74 98 88 106 94C122 92 124 74 132 64C130 50 142 40 148 18Z", mane)}${path("M146 24C130 24 124 34 126 46C114 50 112 60 117 70C112 76 112 84 114 90C124 84 126 72 133 63C131 49 142 40 146 24Z", mane2)}
${path("M132 46C130 26 150 18 162 27C172 34 187 46 187 58C186 69 174 71 165 66C152 68 134 64 132 46Z", coat)}
${path("M138 30L138 12L152 22Z", coat)}${path("M154 23L174 0L166 30Z", horn)}${line("M160 17L168 20", INK, 2)}
${path("M150 19C140 24 136 34 140 46C148 44 156 36 156 24Z", mane)}
${circle(163, 45, 4.5, INK, 'stroke="none"')}${circle(164.6, 43.4, 1.6, "#fff", 'stroke="none"')}${ellipse(170, 57, 5, 3.2, "#F59AB5", 'stroke="none"')}${line("M176 63Q180 65 183 61", INK, 2.4)}
<g transform="translate(100 80) scale(1 ${flap.toFixed(2)}) translate(-100 -80)">${path("M86 84C62 66 44 40 24 26C40 20 56 24 66 32C60 20 58 14 56 6C84 10 116 34 118 76Q104 92 86 84Z", wing)}${path("M92 82C78 66 70 46 66 32C88 40 106 56 110 78Z", lighten(wing, 0.35))}${path("M100 80C96 66 90 56 84 48C98 54 110 62 114 78Z", lighten(wing, 0.7))}</g>
${path(twinklePath(76, 98, 7), lighten(mane2, 0.2), 'stroke-width="1.5"')}
`)}</g>`;
}
