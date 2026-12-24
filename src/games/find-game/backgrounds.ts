import { designUrl } from "../../shared/art/design.ts";
import { icon, type IconName } from "../../shared/art/icons.ts";
import { circle, darken, ellipse, group, heartPath, lighten, line, mix, NS, path, rect, soften, starPath, twinklePath } from "../../shared/art/svg.ts";

export const SCENE_WIDTH = 1080;
export const SCENE_HEIGHT = 620;
export const SCENE_BOX = `0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`;

type Layout = "parlour" | "shop" | "outdoors";
type Style = "wood" | "cloud" | "rock" | "leaf";
interface Ledge { x: number; w: number; y: number }
interface Geometry { ledges: Ledge[]; table: Ledge; floor: number; prop: { x: number; y: number; s: number } }

/** Where things can stand. The slots in each scene file were made from these. */
export const LAYOUTS: Record<Layout, Geometry> = {
  parlour: { ledges: [{ x: 28, w: 400, y: 178 }, { x: 652, w: 400, y: 178 }, { x: 28, w: 400, y: 290 }, { x: 652, w: 400, y: 290 }], table: { x: 200, w: 680, y: 400 }, floor: 420, prop: { x: 540, y: 145, s: 190 } },
  shop: { ledges: [{ x: 28, w: 550, y: 172 }, { x: 28, w: 550, y: 278 }, { x: 28, w: 550, y: 384 }, { x: 640, w: 412, y: 196 }], table: { x: 620, w: 440, y: 400 }, floor: 420, prop: { x: 846, y: 268, s: 120 } },
  outdoors: { ledges: [{ x: 110, w: 290, y: 172 }, { x: 440, w: 230, y: 142 }, { x: 720, w: 330, y: 176 }, { x: 30, w: 300, y: 296 }, { x: 750, w: 300, y: 300 }], table: { x: 345, w: 390, y: 366 }, floor: 405, prop: { x: 540, y: 232, s: 130 } },
};

interface Look {
  layout: Layout;
  style: Style;
  wall: string;
  floor: string;
  wood: string;
  cloth: string;
  motif: "dots" | "stripes" | "hearts" | "stars" | "clouds" | "bubbles" | "checks";
  prop: IconName;
}
export const BACKGROUNDS: Record<string, Look> = {
  "nail-salon": { layout: "parlour", style: "wood", wall: "#8FE3DC", floor: "#C3B6EE", wood: "#9C86D9", cloth: "#F6B8CC", motif: "stripes", prop: "polish" },
  "dumpling-kitchen": { layout: "shop", style: "wood", wall: "#FBE3B0", floor: "#F6C9B0", wood: "#B9835A", cloth: "#EE6B7B", motif: "checks", prop: "dumpling" },
  "butter-kitchen": { layout: "parlour", style: "wood", wall: "#FFF0B8", floor: "#BFE3F5", wood: "#E0B06A", cloth: "#7FB6EE", motif: "checks", prop: "butter" },
  "unicorn-meadow": { layout: "outdoors", style: "cloud", wall: "#C3B6EE", floor: "#A9E8C5", wood: "#FFFFFF", cloth: "#F6B8CC", motif: "stars", prop: "unicorn" },
  "movie-set": { layout: "shop", style: "wood", wall: "#E88C9C", floor: "#B9A6D9", wood: "#7A6AAE", cloth: "#FFD66B", motif: "stripes", prop: "clapper" },
  "hair-salon": { layout: "shop", style: "wood", wall: "#F6B8CC", floor: "#D9F0EE", wood: "#5FC9C3", cloth: "#FFF0C2", motif: "dots", prop: "hairdryer" },
  "fashion-store": { layout: "shop", style: "wood", wall: "#DCCFF7", floor: "#F9DCE6", wood: "#F07FA8", cloth: "#8FE3DC", motif: "stripes", prop: "dress" },
  "candy-shop": { layout: "parlour", style: "wood", wall: "#FBCBDD", floor: "#FFF0C2", wood: "#F07FA8", cloth: "#C3B6EE", motif: "stripes", prop: "lollipop" },
  bakery: { layout: "shop", style: "wood", wall: "#CDEFE6", floor: "#F6DDBE", wood: "#C99B73", cloth: "#F6B8CC", motif: "dots", prop: "cupcake" },
  beach: { layout: "outdoors", style: "rock", wall: "#A9DDF5", floor: "#FBE3B0", wood: "#D9B98A", cloth: "#EE8C9C", motif: "clouds", prop: "sun" },
  "under-the-sea": { layout: "outdoors", style: "rock", wall: "#7CC4E8", floor: "#F3E0B4", wood: "#B09BE0", cloth: "#F6B8CC", motif: "bubbles", prop: "whale" },
  "cat-cafe": { layout: "parlour", style: "wood", wall: "#D6EBC9", floor: "#EFD3B4", wood: "#B9835A", cloth: "#FFD66B", motif: "hearts", prop: "cat" },
  "space-party": { layout: "outdoors", style: "cloud", wall: "#6A5FB5", floor: "#A99AE3", wood: "#D9D0FA", cloth: "#FFD66B", motif: "stars", prop: "planet" },
  sleepover: { layout: "parlour", style: "wood", wall: "#8E82CC", floor: "#C9BFF0", wood: "#6C5FAE", cloth: "#F6B8CC", motif: "stars", prop: "moon" },
  "fairy-garden": { layout: "outdoors", style: "leaf", wall: "#CDEFF7", floor: "#9EDDAE", wood: "#C99B73", cloth: "#F07FA8", motif: "clouds", prop: "butterfly" },
  "boba-cafe": { layout: "shop", style: "wood", wall: "#E7D6F5", floor: "#E8CDB0", wood: "#A5795A", cloth: "#A9E8C5", motif: "bubbles", prop: "boba" },
  "magic-school": { layout: "shop", style: "wood", wall: "#7E8FD6", floor: "#C3B6EE", wood: "#8A6BB0", cloth: "#5FC9C3", motif: "stars", prop: "wand" },
  "music-studio": { layout: "parlour", style: "wood", wall: "#FFD9B0", floor: "#B8E3E0", wood: "#EE8C6B", cloth: "#9C86D9", motif: "dots", prop: "headphones" },
  "birthday-party": { layout: "parlour", style: "wood", wall: "#BFE3F5", floor: "#FBCBDD", wood: "#5FC9C3", cloth: "#FFD66B", motif: "hearts", prop: "cake" },
  "makeup-studio": { layout: "parlour", style: "wood", wall: "#F9D3DF", floor: "#E3D8F8", wood: "#C78BB8", cloth: "#8FE3DC", motif: "hearts", prop: "lipstick" },
};

/** Rooms painted for the approved design; the others are drawn by the code below. */
export const PAINTINGS: Record<string, string> = { "nail-salon": "scene-nail" };

/** Colours run past the picture's edges, so any iPad shape is filled. */
const wide = (y: number, h: number, fill: string) => rect(-400, y, SCENE_WIDTH + 800, h, 0, fill, NS);

function motif(look: Look, floor: number): string {
  const pale = lighten(look.wall, 0.42);
  const out: string[] = [];
  if (look.motif === "stripes") for (let x = -390; x < 1480; x += 90) out.push(rect(x, -400, 44, floor + 400, 0, pale, NS));
  else if (look.motif === "checks") {
    for (let y = -376, row = 0; y < floor; y += 48, row++) for (let x = -400 + (row % 2) * 48; x < 1480; x += 96) out.push(rect(x, y, 48, Math.min(48, floor - y), 0, pale, NS));
  } else {
    const draw = { dots: (x: number, y: number) => circle(x, y, 9, pale, NS), hearts: (x: number, y: number) => path(heartPath(x, y, 12), pale, NS), stars: (x: number, y: number, i: number) => path(i % 3 ? twinklePath(x, y, 13) : starPath(x, y, 12), pale, NS), clouds: (x: number, y: number, i: number) => (i % 4 ? "" : ellipse(x, y, 70, 22, pale, NS) + circle(x - 16, y - 16, 26, pale, NS) + circle(x + 24, y - 10, 20, pale, NS)), bubbles: (x: number, y: number, i: number) => circle(x, y, 6 + (i % 4) * 5, "none", `stroke="${pale}" stroke-width="4"`) }[look.motif];
    for (let y = -30, row = 0, i = 0; y < floor - 10; y += 58, row++) for (let x = -370 + (row % 2) * 45; x < 1460; x += 90) out.push(draw(x, y, i++));
  }
  return out.join("");
}

function ledge({ x, w, y }: Ledge, look: Look): string {
  const { wood } = look;
  if (look.style === "cloud") {
    const puffs = Array.from({ length: Math.round(w / 46) }, (_, i) => circle(x + 24 + i * ((w - 48) / (Math.round(w / 46) - 1)), y + 14 + (i % 2) * 6, 26, wood, NS)).join("");
    return `<g opacity=".95">${puffs}${rect(x + 6, y - 6, w - 12, 26, 13, wood, NS)}</g>`;
  }
  if (look.style === "rock") return path(`M${x} ${y}Q${x + 6} ${y - 10} ${x + 24} ${y - 8}H${x + w - 24}Q${x + w - 4} ${y - 10} ${x + w} ${y}Q${x + w * 0.86} ${y + 40} ${x + w * 0.7} ${y + 26}Q${x + w / 2} ${y + 54} ${x + w * 0.32} ${y + 28}Q${x + w * 0.12} ${y + 42} ${x} ${y}Z`, wood);
  if (look.style === "leaf") return path(`M${x} ${y - 6}H${x + w}Q${x + w - 10} ${y + 18} ${x + w * 0.75} ${y + 16}H${x + 20}Q${x} ${y + 14} ${x} ${y - 6}Z`, wood) + Array.from({ length: Math.floor(w / 38) }, (_, i) => ellipse(x + 20 + i * 38, y + 14 + (i % 2) * 5, 17, 9, "#7ED6A5", `transform="rotate(${i % 2 ? 24 : -20} ${x + 20 + i * 38} ${y + 14})"`)).join("");
  return rect(x - 4, y, w + 8, 15, 6, wood) + [x + 40, x + w - 40].map((bx) => path(`M${bx - 9} ${y + 15}H${bx + 9}V${y + 30}Q${bx} ${y + 42} ${bx - 9} ${y + 30}Z`, darken(wood, 0.15))).join("");
}

function table({ x, w, y }: Ledge, look: Look): string {
  const { wood, cloth } = look;
  if (look.style !== "wood") {
    // Outdoors the table is a picnic blanket on a mound.
    const mound = ellipse(x + w / 2, SCENE_HEIGHT + 30, w * 0.95, SCENE_HEIGHT + 30 - y, lighten(look.floor, look.style === "cloud" ? 0.5 : 0.22), NS);
    return mound + path(`M${x + 20} ${y - 6}H${x + w - 20}L${x + w + 24} ${y + 66}H${x - 24}Z`, cloth) + path(`M${x + w * 0.3} ${y - 6}H${x + w * 0.42}L${x + w * 0.4} ${y + 66}H${x + w * 0.26}ZM${x + w * 0.62} ${y - 6}H${x + w * 0.74}L${x + w * 0.78} ${y + 66}H${x + w * 0.64}Z`, lighten(cloth, 0.5), NS);
  }
  const scallops = Math.round(w / 46);
  const step = w / scallops;
  const legs = [x + 26, x + w - 48].map((lx) => rect(lx, y + 14, 22, 130, 8, darken(wood, 0.12))).join("");
  return ellipse(x + w / 2, y + 144, w / 2 + 20, 16, darken(look.floor, 0.16), NS) + legs + path(`M${x} ${y + 10}V${y + 34}${Array.from({ length: scallops }, (_, i) => `Q${x + (i + 0.5) * step} ${y + 66} ${x + (i + 1) * step} ${y + 34}`).join("")}V${y + 10}Z`, cloth) + rect(x - 8, y, w + 16, 18, 9, lighten(cloth, 0.35));
}

/** Where the room ends: a painted post, with a drawn-back curtain and plain wall beyond it. */
function roomEdges(look: Look): string {
  const cloth = mix(look.wood, look.cloth, 0.35);
  const side = (id: string) => {
    const pleats = Array.from({ length: 13 }, (_, i) => {
      const x = -34 - i * 30;
      return path(`M${x} -400V640H${x - 30}V-400Z`, `url(#${id}pleat)`, NS) + line(`M${x - 30} -400V640`, darken(cloth, 0.3), 1.6, 'opacity=".5"');
    }).join("");
    const post = rect(-34, -400, 34, 1100, 0, `url(#${id}post)`, NS) + line("M-34 -400V700M0 -400V700", darken(look.wood, 0.35), 2.2) + line("M-25 -400V700", "#fff", 2.5, 'opacity=".55"') + rect(-42, 556, 50, 90, 8, lighten(look.wood, 0.2), `stroke="${darken(look.wood, 0.35)}" stroke-width="2.2"`) + path(starPath(-17, 592, 13), "#FFE08A", 'stroke="#C99632" stroke-width="1.5"');
    return `<linearGradient id="${id}pleat"><stop stop-color="${darken(cloth, 0.24)}"/><stop offset=".45" stop-color="${lighten(cloth, 0.28)}"/><stop offset="1" stop-color="${darken(cloth, 0.12)}"/></linearGradient><linearGradient id="${id}post"><stop stop-color="${lighten(look.wood, 0.5)}"/><stop offset=".6" stop-color="${look.wood}"/><stop offset="1" stop-color="${darken(look.wood, 0.2)}"/></linearGradient><linearGradient id="${id}shade"><stop stop-color="#1b2a52" stop-opacity=".2"/><stop offset="1" stop-color="#1b2a52" stop-opacity="0"/></linearGradient>` + pleats + rect(-440, 610, 406, 40, 0, darken(cloth, 0.3), NS) + rect(-440, 640, 440, 300, 0, darken(look.floor, 0.2), NS) + rect(0, -400, 30, 1100, 0, `url(#${id}shade)`, NS) + post;
  };
  return side("edge") + group(`translate(${SCENE_WIDTH} 0) scale(-1 1)`, side("edge"));
}

/** The room or place behind the clutter, as SVG markup in the SCENE_BOX. */
export function backgroundArt(id: string): string {
  const painting = PAINTINGS[id];
  if (painting) {
    const look = BACKGROUNDS[id];
    return `${wide(-400, 1300, look.wall)}<image href="${designUrl(painting)}" width="1080" height="810"/><linearGradient id="carpet" x2="0" y2="1"><stop stop-color="#4BA9AD" stop-opacity="0"/><stop offset=".16" stop-color="#4BA9AD"/></linearGradient>${rect(0, 586, SCENE_WIDTH, 240, 0, "url(#carpet)", NS)}${roomEdges(look)}`;
  }
  const look = BACKGROUNDS[id] ?? BACKGROUNDS["nail-salon"];
  const { ledges, table: top, floor, prop } = LAYOUTS[look.layout];
  const indoors = look.style === "wood";
  const board = darken(look.floor, 0.1);
  const ground = indoors
    ? wide(floor, 700, look.floor) + wide(floor - 14, 16, "#FFF8EE") + Array.from({ length: 5 }, (_, i) => line(`M-400 ${floor + 28 + i * 40}H1480`, board, 3)).join("") + ellipse(540, 545, 430, 62, lighten(look.cloth, 0.45), NS) + ellipse(540, 545, 380, 48, lighten(look.cloth, 0.7), NS)
    : wide(floor + 30, 700, look.floor) + path(`M-400 ${floor + 40}Q-120 ${floor - 40} 160 ${floor + 10}T700 ${floor}T1200 ${floor + 6}T1500 ${floor + 30}V${floor + 60}H-400Z`, look.floor, NS);
  const { x, y, s } = prop;
  // A faded shop sign, so it is never mistaken for something to find.
  const sign = indoors ? circle(x, y, s * 0.52, look.wood, 'stroke-width="3"') + circle(x, y, s * 0.44, "#FFF8EE", 'stroke-width="2"') + `<g opacity=".4">${group(`translate(${x - s * 0.33} ${y - s * 0.33}) scale(${s * 0.0066})`, icon(look.prop))}</g>` : "";
  return soften(`${wide(-400, floor + 440, look.wall)}${motif(look, floor)}${ground}${sign}<g stroke-width="2.4" stroke-linejoin="round">${table(top, look)}${ledges.map((l) => ledge(l, look)).join("")}</g>`) + (indoors ? roomEdges(look) : "");
}
