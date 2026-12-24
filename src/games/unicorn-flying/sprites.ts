import { icon, type IconName, svgDataUrl, svgDoc } from "../../shared/art/icons";
import { pegasus } from "../../shared/art/pegasus";
import { circle, ellipse, group, INK, path, rect, starPath, twinklePath } from "../../shared/art/svg";
import { PILLAR_WIDTH } from "./obstacles";

/** An SVG drawn once at the size it is needed, so the game loop only copies pixels. */
async function sprite(body: string, viewBox: string, w: number, h: number, scale: number): Promise<HTMLCanvasElement> {
  const image = new Image();
  image.src = svgDataUrl(svgDoc(body, viewBox, `width="${Math.ceil(w * scale)}" height="${Math.ceil(h * scale)}"`));
  await image.decode().catch(() => new Promise((resolve) => (image.complete ? resolve(null) : (image.onload = resolve))));
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}
const g = (body: string, w = 4) => `<g stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;

const pillar = (a: string, b: string, c: string) =>
  g(path("M12 700V60L30 14L46 40L62 4L88 56V700Z", a) + path("M46 40L62 4L88 56V700H58V80Z", b) + path("M12 700V60L30 14L36 70V700Z", c)) + [120, 220, 330, 450, 570].map((y, i) => path(twinklePath(i % 2 ? 70 : 24, y, 9), "#fff", 'opacity=".9"')).join("");
const ISLAND = g(path("M10 52Q8 40 30 38H160Q184 40 180 52Q168 92 134 112Q112 152 92 164Q74 148 58 112Q20 92 10 52Z", "#C99B73") + path("M10 52Q4 30 34 28H156Q188 30 180 54Q166 70 152 56Q138 74 122 58Q106 76 90 58Q74 74 60 58Q44 72 32 58Q18 68 10 52Z", "#7ED6A5")) + group("translate(24 -12) scale(.46)", icon("tulip")) + group("translate(112 -14) scale(.48)", icon("mushroom")) + group("translate(72 -6) scale(.38)", icon("flower"));
const FRIENDS = g(path("M10 150Q0 120 40 118H380Q424 120 410 150Q380 210 300 226Q210 250 120 226Q40 210 10 150Z", "#C99B73") + path("M10 150Q-6 110 44 106H376Q428 108 410 152Q380 176 350 154Q318 180 286 156Q252 182 218 156Q184 182 152 156Q120 180 86 156Q46 176 10 150Z", "#7ED6A5")) + group("translate(110 -40) scale(2)", icon("rainbow")) + ([["bunny", 24], ["unicorn", 112], ["cat", 208], ["bear", 300]] as [IconName, number][]).map(([n, x], i) => group(`translate(${x} ${34 + (i % 2) * 8}) scale(.94)`, icon(n, { mood: "joy", ...(n === "unicorn" && { colour: "#F07FA8" }) }))).join("");
/** Half of a ring, so the unicorn can fly between the back and the front. */
const ring = (front: boolean) => {
  const d = front ? "M30 8A22 92 0 0 1 30 192" : "M30 8A22 92 0 0 0 30 192";
  return `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="${INK}" stroke-width="18"/><path d="${d}" stroke="${front ? "#FFD66B" : "#EDB944"}" stroke-width="11"/></g>` + [[30, 8], [30, 192], ...(front ? [[51, 70], [51, 130]] : [[9, 70], [9, 130]])].map(([x, y]) => path(twinklePath(x, y, 8), "#fff", `stroke="${INK}" stroke-width="1.5"`)).join("");
};

export interface Theme {
  sky: [string, string, string];
  hills: [string, string];
  far: IconName;
  farColour?: string;
  night: boolean;
  crystal: [string, string, string];
}
export const THEMES: Theme[] = [
  { sky: ["#9FD3F2", "#C9ECF7", "#E6FAF3"], hills: ["#A9E8C5", "#7ED6A5"], far: "cloud", night: false, crystal: ["#8FE3DC", "#5FC9C3", "#C9F5F0"] },
  { sky: ["#9C86D9", "#F6B8CC", "#FFE3B8"], hills: ["#C99BD6", "#9C86D9"], far: "cloud", farColour: "#FFE9F0", night: false, crystal: ["#C3B6EE", "#9C86D9", "#E9E2FC"] },
  { sky: ["#2B2A63", "#54489A", "#9C86D9"], hills: ["#4A4390", "#363273"], far: "star", night: true, crystal: ["#F6B8CC", "#F07FA8", "#FDE0EA"] },
];
const COATS = [{}, { mane: "#F07FA8", mane2: "#FFD66B", wing: "#8FE3DC" }, { mane: "#5FC9C3", mane2: "#F6B8CC", wing: "#FFD66B" }];

export async function loadSprites(level: number, gap: number, scale: number) {
  const theme = THEMES[level - 1];
  const make = (body: string, box: string, w: number, h: number) => sprite(body, box, w, h, scale);
  const flaps = [1, 0.62, 0.3, -0.45];
  const [cloud, island, balloon, pillarArt, ringBack, ringFront, star, friends, far, archTop, ...unicorn] = await Promise.all([
    make(icon("cloud", { mood: "sleepy", colour: theme.night ? "#C3B6EE" : "#FFFFFF" }), "-2 20 104 64", 200, 123),
    make(ISLAND, "-4 -18 196 188", 190, 182),
    make(icon("balloon", { colour: ["#F07FA8", "#FFB26B", "#8FE3DC"][level - 1] }), "0 0 100 102", 120, 122),
    make(pillar(...theme.crystal), "8 0 84 700", PILLAR_WIDTH, 700),
    make(ring(false), "-6 -6 72 212", 60 * (gap / 184), gap * (212 / 184)),
    make(ring(true), "-6 -6 72 212", 60 * (gap / 184), gap * (212 / 184)),
    make(`<g stroke="${INK}" stroke-width="5" stroke-linejoin="round">${path(starPath(50, 54, 44), "#FFD66B")}</g>${ellipse(36, 44, 5, 9, "#fff", 'transform="rotate(25 36 44)" opacity=".8"')}`, "0 0 100 104", 46, 48),
    make(FRIENDS, "-6 -46 432 292", 432, 292),
    make(theme.far === "star" ? path(twinklePath(50, 50, 46), "#FFF3C4") : path("M24 78C4 78 4 50 24 50C22 26 52 20 60 38C78 30 90 46 82 56C98 60 94 78 78 78Z", theme.farColour ?? "#fff", `opacity=".75"`), "-2 14 104 72", 150, 104),
    make(g(rect(6, 6, 148, 34, 16, theme.crystal[0]) + [30, 80, 130].map((x) => circle(x, 23, 8, "#FFD66B")).join("")), "0 0 160 46", 128, 37),
    ...flaps.map((flap) => make(pegasus(COATS[level - 1], flap), "-6 -30 212 230", 150, 163)),
  ]);
  return { theme, cloud, island, balloon, pillar: pillarArt, ringBack, ringFront, star, friends, far, archTop, unicorn };
}
export type Sprites = Awaited<ReturnType<typeof loadSprites>>;
