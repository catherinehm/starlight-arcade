import { designUrl } from "../../shared/art/design";
import { svgDataUrl, svgDoc } from "../../shared/art/icons";
import { UI_ICONS } from "../../shared/art/uiIcons";
import { twinklePath, path, ellipse, circle, line } from "../../shared/art/svg";

type Paint = (c: CanvasRenderingContext2D) => void;
/** A picture made once at the size it is needed, so the game loop only copies pixels. */
function sheet(w: number, h: number, scale: number, paint: Paint): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  const c = canvas.getContext("2d")!;
  c.scale(scale, scale);
  c.imageSmoothingQuality = "high";
  paint(c);
  return canvas;
}
async function load(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode().catch(() => new Promise((resolve) => (image.complete ? resolve(null) : (image.onload = resolve))));
  return image;
}
const drawn = (body: string, viewBox: string, w: number, h: number) => load(svgDataUrl(svgDoc(body, viewBox, `width="${w * 2}" height="${h * 2}"`)));

/** Half of a glowing gold ring, so the unicorn can fly between the back and the front. */
const ring = (front: boolean) => {
  const d = front ? "M30 8A22 92 0 0 1 30 192" : "M30 8A22 92 0 0 0 30 192";
  return `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="#FFD76A" stroke-width="26" opacity=".22"/><path d="${d}" stroke="#FFC94F" stroke-width="15" opacity=".5"/><path d="${d}" stroke="${front ? "#FFDf7E" : "#F3BE52"}" stroke-width="9"/><path d="${d}" stroke="#FFFBE0" stroke-width="3.5"/></g>` + [[30, 8, 9], [30, 192, 9], ...(front ? [[51, 70, 7], [51, 130, 9], [60, 100, 5]] : [[9, 70, 9], [9, 130, 7], [0, 96, 5]])].map(([x, y, r]) => path(twinklePath(x, y, r), "#fff")).join("");
};
/** A bank of soft clouds that repeats sideways. */
export const BANK_WIDTH = 900;
function bank(light: string, shade: string, seed: number): string {
  const puffs = Array.from({ length: 12 }, (_, i) => ({ x: i * 75 + ((i * 37 * seed) % 30), y: 96 + ((i * 53 * seed) % 60), r: 62 + ((i * 29 * seed) % 38) }));
  const all = puffs.flatMap((p) => [p, { ...p, x: p.x - BANK_WIDTH }, { ...p, x: p.x + BANK_WIDTH }]);
  return `<radialGradient id="p" cx=".42" cy=".22" r=".8"><stop stop-color="${light}"/><stop offset="1" stop-color="${shade}"/></radialGradient><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${shade}" stop-opacity="0"/><stop offset=".5" stop-color="${shade}"/></linearGradient>${all.sort((a, b) => a.y - b.y).map((p) => circle(p.x, p.y, p.r, "url(#p)")).join("")}<rect y="120" width="${BANK_WIDTH}" height="180" fill="url(#b)"/>`;
}

export interface Theme {
  sky: [string, string, string];
  banks: [[string, string], [string, string]];
  night: boolean;
}
export const THEMES: Theme[] = [
  { sky: ["#3F97AE", "#5CC5C8", "#9AE6D9"], banks: [["#E9E2FB", "#B3B9EC"], ["#FFFFFF", "#C9B9F0"]], night: false },
  { sky: ["#7C62BE", "#E59AC4", "#FFDDB6"], banks: [["#FFD9E6", "#D09AD0"], ["#FFF1EC", "#E6AFD4"]], night: false },
  { sky: ["#25295F", "#4F4A9E", "#9A83D6"], banks: [["#8E86D6", "#5A529F"], ["#C2B4F2", "#7568BC"]], night: true },
];
const LOOKS = ["", "-b", "-c"];

export async function loadSprites(level: number, gap: number, scale: number) {
  const theme = THEMES[level - 1];
  const art = (name: string) => load(designUrl(name));
  const sleepy = line("M-15 0Q-10 5 -5 0M9 0Q14 5 19 0M0 7Q3 10 6 7", "#6B5A92", 2.6, 'stroke-linecap="round"') + ellipse(-19, 8, 5, 3, "#F7A9C4") + ellipse(23, 8, 5, 3, "#F7A9C4");
  const [cloudArt, faceArt, isle, balloons, crystal, crystalTall, arch, friendsArt, body, wing, starArt, backArt, frontArt, bankFar, bankNear, twinkle] = await Promise.all([
    art("f-cloud"), drawn(sleepy, "-30 -8 60 24", 80, 32), art("f-isle"), art("f-balloons"), art("f-crystal"), art("f-crystal2"), art("f-arch"), art("f-friends"), art(`f-body${LOOKS[level - 1]}`), art(`f-wing${LOOKS[level - 1]}`),
    drawn(UI_ICONS.star, "0 0 100 104", 46, 48), drawn(ring(false), "-14 -6 88 212", 88, 212), drawn(ring(true), "-14 -6 88 212", 88, 212),
    drawn(bank(...theme.banks[0], 1), `0 0 ${BANK_WIDTH} 300`, BANK_WIDTH, 300), drawn(bank(...theme.banks[1], 2), `0 0 ${BANK_WIDTH} 300`, BANK_WIDTH, 300), drawn(path(twinklePath(20, 20, 19), "#fff"), "0 0 40 40", 40, 40),
  ]);
  const make = (w: number, h: number, paint: Paint) => sheet(w, h, scale, paint);
  const plain = (image: HTMLImageElement, w: number, h: number) => make(w, h, (c) => c.drawImage(image, 0, 0, w, h));
  const [rw, rh] = [88 * (gap / 184), 212 * (gap / 184)];
  // The wing turns about the shoulder of the painted unicorn.
  const flaps = [8, -12, -32, -52].map((turn) =>
    make(190, 170, (c) => {
      const k = 190 / 304;
      c.scale(k, k);
      c.translate(0, 28);
      c.drawImage(body, 0, 0, 304, 234);
      c.translate(166, 132);
      c.rotate((turn * Math.PI) / 180);
      c.drawImage(wing, -166, -132, 304, 234);
    }),
  );
  return {
    theme,
    cloud: make(210, 112, (c) => { c.drawImage(cloudArt, 0, 0, 210, 110); c.drawImage(faceArt, 66, 50, 80, 32); }),
    far: plain(cloudArt, 160, 84), island: plain(isle, 200, 178), balloon: plain(balloons, 136, 116),
    crystal: plain(crystal, 112, 183), crystalTall: plain(crystalTall, 102, 183), arch: plain(arch, 170, 196),
    ringBack: plain(backArt, rw, rh), ringFront: plain(frontArt, rw, rh), ringSize: [rw, rh] as const,
    star: plain(starArt, 46, 48), friends: plain(friendsArt, 340, 291), twinkle: plain(twinkle, 40, 40),
    banks: [plain(bankFar, BANK_WIDTH, 300), plain(bankNear, BANK_WIDTH, 300)], unicorn: flaps,
  };
}
export type Sprites = Awaited<ReturnType<typeof loadSprites>>;
