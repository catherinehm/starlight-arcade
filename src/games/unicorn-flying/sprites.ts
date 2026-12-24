import { designUrl } from "../../shared/art/design";
import { icon, svgDataUrl, svgDoc } from "../../shared/art/icons";
import { UI_ICONS } from "../../shared/art/uiIcons";
import { twinklePath, path, ellipse, circle, line } from "../../shared/art/svg";
import { type Gift, GIFTS } from "./levels";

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
/** Each present in a soft bubble, 100 by 100. */
const RAINBOW = ["#FF8FB1", "#FFC36B", "#FFF08A", "#8FE8B5", "#7CCBFF", "#C3A2FF"];
const rainbow = RAINBOW.map((k, i) => `<path d="M${18 + i * 5} 68A${32 - i * 5} ${32 - i * 5} 0 0 1 ${82 - i * 5} 68" fill="none" stroke="${k}" stroke-width="5.6"/>`).join("");
const wingArt = `<path d="M18 74C10 44 26 18 74 16C80 30 74 38 66 42C74 48 68 58 58 58C62 66 52 74 42 70C36 78 24 80 18 74Z" fill="#FFE9A8" stroke="#D59A35" stroke-width="3.5" stroke-linejoin="round"/>` + [[38, 40, 9], [56, 30, 7], [34, 60, 6]].map(([x, y, r]) => path(twinklePath(x, y, r), "#fff")).join("");
const at = (body: string, x: number, y: number, s: number, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s}) translate(-50 -50)">${body}</g>`;
const bubble = (body: string) => circle(50, 50, 47, "#FFFFFF", 'fill-opacity=".34" stroke="#FFFFFF" stroke-width="4"') + body + line("M16 38Q22 20 40 13", "#fff", 5, 'stroke-linecap="round" opacity=".95"');
const GIFT_ART: Record<Gift, string> = {
  crown: at(icon("crown", { colour: "#FFD66B" }), 50, 50, 0.66), wings: at(wingArt, 52, 52, 0.82), flowers: at(icon("flower", { colour: "#F6A8CB" }), 50, 50, 0.66), bow: at(icon("bow", { colour: "#F07FA8" }), 50, 52, 0.72), rainbow: at(rainbow, 50, 56, 0.95),
};
const blossom = (x: number, y: number, k: string, s = 1) => [0, 72, 144, 216, 288].map((a) => circle(x + 6.5 * s * Math.cos((a * Math.PI) / 180), y + 6.5 * s * Math.sin((a * Math.PI) / 180), 5.2 * s, k, 'stroke="#C0719A" stroke-width="1"')).join("") + circle(x, y, 4 * s, "#FFD66B", 'stroke="#C99632" stroke-width="1"');
/** What it looks like once worn, over the painted unicorn in its own 304 by 262 box (28 above the painting). */
const WORN_ART: Partial<Record<Gift, string>> = {
  crown: at(icon("crown", { colour: "#FFD66B" }), 232, 51, 0.6, 8),
  flowers: [[190, 152, "#FF9CC2"], [199, 166, "#FFFFFF"], [211, 177, "#C9A9F5"], [225, 184, "#FF9CC2"], [239, 187, "#FFFFFF"]].map(([x, y, k]) => blossom(Number(x), Number(y), String(k), 1.15)).join(""),
  bow: at(icon("bow", { colour: "#F07FA8" }), 102, 160, 0.42, -24),
};
const LOOKS = ["", "-b", "-c"];

export async function loadSprites(level: number, gap: number, scale: number) {
  const theme = THEMES[level - 1];
  const art = (name: string) => load(designUrl(name));
  const sleepy = line("M-15 0Q-10 5 -5 0M9 0Q14 5 19 0M0 7Q3 10 6 7", "#6B5A92", 2.6, 'stroke-linecap="round"') + ellipse(-19, 8, 5, 3, "#F7A9C4") + ellipse(23, 8, 5, 3, "#F7A9C4");
  const [cloudArt, faceArt, isle, balloons, crystal, crystalTall, arch, friendsArt, body, wing, starArt, backArt, frontArt, giftArt, wornArt, bankFar, bankNear, twinkle] = await Promise.all([
    art("f-cloud"), drawn(sleepy, "-30 -8 60 24", 80, 32), art("f-isle"), art("f-balloons"), art("f-crystal"), art("f-crystal2"), art("f-arch"), art("f-friends"), art(`f-body${LOOKS[level - 1]}`), art(`f-wing${LOOKS[level - 1]}`),
    drawn(UI_ICONS.star, "0 0 100 104", 46, 48), drawn(ring(false), "-14 -6 88 212", 88, 212), drawn(ring(true), "-14 -6 88 212", 88, 212),
    drawn(GIFTS.map((g, i) => at(bubble(GIFT_ART[g]), 50 + i * 100, 50, 1)).join(""), "0 0 500 100", 500, 100), drawn(Object.values(WORN_ART).join(""), "0 0 304 262", 304, 262),
    drawn(bank(...theme.banks[0], 1), `0 0 ${BANK_WIDTH} 300`, BANK_WIDTH, 300), drawn(bank(...theme.banks[1], 2), `0 0 ${BANK_WIDTH} 300`, BANK_WIDTH, 300), drawn(path(twinklePath(20, 20, 19), "#fff"), "0 0 40 40", 40, 40),
  ]);
  const make = (w: number, h: number, paint: Paint) => sheet(w, h, scale, paint);
  const plain = (image: HTMLImageElement, w: number, h: number) => make(w, h, (c) => c.drawImage(image, 0, 0, w, h));
  const [rw, rh] = [88 * (gap / 184), 212 * (gap / 184)];
  // The wing turns about the shoulder of the painted unicorn.
  const glitter = make(304, 234, (c) => {
    c.drawImage(wing, 0, 0, 304, 234);
    c.globalCompositeOperation = "source-atop";
    const shine = c.createLinearGradient(50, 0, 180, 140);
    ["#FFF3A8", "#FFB3DA", "#B9A2FF", "#8FF0F0", "#FFF3A8"].forEach((k, i) => shine.addColorStop(i / 4, k));
    c.globalAlpha = 0.72;
    c.fillStyle = shine;
    c.fillRect(0, 0, 304, 234);
    c.globalAlpha = 1;
    for (let i = 0; i < 46; i++) {
      const s = 5 + ((i * 7) % 5) * 2.4;
      c.drawImage(twinkle, 46 + ((i * 53) % 130), 4 + ((i * 37) % 134), s, s);
    }
  });
  const flapping = (feathers: CanvasImageSource, grow: number) => [8, -12, -32, -52].map((turn) =>
    make(190, 170, (c) => {
      const k = 190 / 304;
      c.scale(k, k);
      c.translate(0, 28);
      c.drawImage(body, 0, 0, 304, 234);
      c.translate(166, 132);
      c.rotate((turn * Math.PI) / 180);
      c.scale(grow, grow);
      c.drawImage(feathers, -166, -132, 304, 234);
    }),
  );
  const worn = Object.keys(WORN_ART) as Gift[];
  // Each worn thing is cut from the one sheet by the part of the unicorn it sits on.
  const parts: Partial<Record<Gift, [number, number, number, number]>> = { crown: [186, 0, 92, 100], flowers: [178, 140, 74, 62], bow: [74, 134, 56, 54] };
  const wearing = Object.fromEntries(worn.map((g) => [g, make(190, 170, (c) => { const k = 190 / 304; const [x, y, w, h] = parts[g]!; c.scale(k, k); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(wornArt, 0, 0, 304, 262); })])) as Partial<Record<Gift, HTMLCanvasElement>>;
  return {
    theme,
    cloud: make(210, 112, (c) => { c.drawImage(cloudArt, 0, 0, 210, 110); c.drawImage(faceArt, 66, 50, 80, 32); }),
    far: plain(cloudArt, 160, 84), island: plain(isle, 200, 178), balloon: plain(balloons, 136, 116),
    crystal: plain(crystal, 112, 183), crystalTall: plain(crystalTall, 102, 183), arch: plain(arch, 170, 196),
    ringBack: plain(backArt, rw, rh), ringFront: plain(frontArt, rw, rh), ringSize: [rw, rh] as const,
    star: plain(starArt, 46, 48), friends: plain(friendsArt, 340, 291), twinkle: plain(twinkle, 40, 40),
    banks: [plain(bankFar, BANK_WIDTH, 300), plain(bankNear, BANK_WIDTH, 300)], unicorn: flapping(wing, 1), glitterUnicorn: flapping(glitter, 1.12), wearing,
    gifts: Object.fromEntries(GIFTS.map((g, i) => [g, make(100, 100, (c) => c.drawImage(giftArt, -i * 100, 0, 500, 100))])) as Record<Gift, HTMLCanvasElement>,
  };
}
export type Sprites = Awaited<ReturnType<typeof loadSprites>>;
