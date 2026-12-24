import type { Flight } from "./engine";
import { type UnicornLevelConfig, WORLD_HEIGHT } from "./levels";
import { centreY } from "./obstacles";
import { BANK_WIDTH, type Sprites } from "./sprites";

/** Where the unicorn sits across the screen, in world units. */
export const UNICORN_AT = 245;
const TRAIL = ["#FF8FB1", "#FFC36B", "#FFF08A", "#8FE8B5", "#7CCBFF", "#C3A2FF"];
export interface Puff { x: number; y: number; vx: number; vy: number; life: number; colour: string }

export function render(c: CanvasRenderingContext2D, art: Sprites, level: UnicornLevelConfig, f: Flight, puffs: Puff[], trail: readonly { x: number; y: number }[], width: number, celebrate: number): void {
  const H = WORLD_HEIGHT;
  const { theme } = art;
  const left = f.x - UNICORN_AT;
  const draw = (image: HTMLCanvasElement, x: number, y: number, w: number, h: number) => c.drawImage(image, x - w / 2, y - h / 2, w, h);

  const sky = c.createLinearGradient(0, 0, 0, H);
  theme.sky.forEach((colour, i) => sky.addColorStop(i / 2, colour));
  c.fillStyle = sky;
  c.fillRect(0, 0, width, H);

  // Stars and far clouds drift slowly, with cloud banks below.
  const drift = (i: number, step: number, speed: number, spread: number) => ((((i * step - left * speed) % spread) + spread) % spread) - 200;
  for (let i = 0; i < 16; i++) {
    c.globalAlpha = (theme.night ? 0.9 : 0.75) * (0.55 + 0.45 * Math.sin(f.time * 2 + i * 1.7));
    const s = 8 + ((i * 7) % 5) * 4;
    draw(art.twinkle, drift(i, 197, 0.1, width + 400), 40 + ((i * 131) % 430), s, s);
  }
  c.globalAlpha = theme.night ? 0.35 : 0.8;
  for (let i = 0; i < 6; i++) {
    const s = 0.55 + ((i * 7) % 5) * 0.16;
    draw(art.far, drift(i, 343, 0.18, width + 400), 90 + ((i * 137) % 260), 160 * s, 84 * s);
  }
  // Faraway islands, small and misty so they are never mistaken for something to steer around.
  const scenery = [art.arch, art.crystalTall, art.island, art.crystal, art.island];
  const shape = [[170, 196], [102, 183], [200, 178], [112, 183], [200, 178]];
  c.globalAlpha = theme.night ? 0.3 : 0.42;
  for (let i = 0; i < 10; i++) {
    const n = i % 5;
    const s = 0.42 + ((i * 3) % 4) * 0.08;
    draw(scenery[n], drift(i, 211, 0.26, width + 700), 250 + ((i * 89) % 200), shape[n][0] * s, shape[n][1] * s);
  }
  c.globalAlpha = 1;
  [[0.35, 190], [0.6, 128]].forEach(([speed, rise], i) => {
    for (let x = -((left * speed) % BANK_WIDTH) - BANK_WIDTH; x < width; x += BANK_WIDTH) c.drawImage(art.banks[i], x, H - rise, BANK_WIDTH + 1, 300);
  });

  const visible = (x: number, margin: number) => x - left > -margin && x - left < width + margin;
  const rings = level.obstacles.filter((o) => o.kind === "sparkle-ring" && visible(o.x, 100));
  const [ringW, ringH] = art.ringSize;
  for (const o of rings) draw(art.ringBack, o.x - left, centreY(o, f.time), ringW, ringH);

  for (const o of level.obstacles) {
    if (!visible(o.x, 160)) continue;
    const x = o.x - left;
    const y = centreY(o, f.time);
    if (o.kind === "crystal-pillar" || o.kind === "crystal-arch") {
      const g = level.gapSize / 2;
      // Little crystal islands float one above another, leaving the gap to fly through.
      const arch = o.kind === "crystal-arch";
      for (let top = y - g - 183, i = 0; top > -183; top -= 158, i++) c.drawImage(i % 2 ? art.crystal : art.crystalTall, x - 53, top, i % 2 ? 112 : 102, 183);
      for (let top = y + g + (arch ? 176 : 158), i = 0; top < H; top += 158, i++) c.drawImage(i % 2 ? art.crystalTall : art.crystal, x - 54, top, i % 2 ? 102 : 112, 183);
      if (arch) c.drawImage(art.arch, x - 85, y + g - 4, 170, 196);
      else c.drawImage(art.crystal, x - 56, y + g - 2, 112, 183);
    } else if (o.kind === "cloud") draw(art.cloud, x, y + 6, 210, 112);
    else if (o.kind === "floating-island") draw(art.island, x, y + 10, 200, 178);
    else if (o.kind === "balloon") draw(art.balloon, x, y - 8, 136, 116);
  }

  level.stars.forEach((s, i) => {
    if (f.collected.has(i) || !visible(s.x, 60)) return;
    const beat = 1 + 0.1 * Math.sin(f.time * 5 + i);
    draw(art.star, s.x - left, s.y, 46 * beat, 48 * beat);
  });

  level.gifts.forEach((g, i) => {
    if (f.opened.has(i) || !visible(g.x, 80)) return;
    const size = 74 + 5 * Math.sin(f.time * 4 + i);
    draw(art.gifts[g.kind], g.x - left, g.y + 5 * Math.sin(f.time * 2.4 + i), size, size);
  });

  if (visible(level.lengthPx + 420, 400)) draw(art.friends, level.lengthPx + 420 - left, 350 + 8 * Math.sin(f.time * 3), 340, 291);

  // A rainbow ribbon follows along behind.
  if (f.wearing.has("rainbow") && trail.length > 2) {
    c.lineWidth = 6.4;
    c.lineJoin = "round";
    TRAIL.forEach((colour, band) => {
      for (let part = 0; part < 4; part++) {
        // Fainter the further back it goes.
        const [from, to] = [Math.floor((trail.length * part) / 4), Math.floor((trail.length * (part + 1)) / 4)];
        c.globalAlpha = 0.16 + part * 0.2;
        c.strokeStyle = colour;
        c.beginPath();
        for (let i = from; i <= Math.min(to, trail.length - 1); i++) c.lineTo(trail[i].x - left - 78, trail[i].y - 10 + band * 6 + 5 * Math.sin(trail[i].x / 34 - f.time * 3));
        c.stroke();
      }
    });
    c.globalAlpha = 1;
  }

  // The unicorn: flapping, tilting, and blinking gently while safe after a bump.
  const flap = [0, 1, 2, 3, 2, 1][Math.floor(f.time * 11) % 6];
  const wobble = f.time < f.safeUntil - 1.2 ? Math.sin(f.time * 26) * 0.16 : 0;
  c.save();
  c.translate(UNICORN_AT + celebrate * 120, f.y + (celebrate ? (300 - f.y) * Math.min(1, celebrate) - 40 * Math.abs(Math.sin(celebrate * 5)) : 0));
  c.rotate((f.vy / 360) * 0.22 + wobble);
  c.globalAlpha = f.time < f.safeUntil && Math.floor(f.time * 8) % 2 ? 0.6 : 1;
  c.drawImage((f.wearing.has("wings") ? art.glitterUnicorn : art.unicorn)[flap], -102, -104, 190, 170);
  for (const gift of f.wearing) {
    const worn = art.wearing[gift];
    if (worn) c.drawImage(worn, -102, -104, 190, 170);
  }
  c.restore();

  for (const o of rings) draw(art.ringFront, o.x - left, centreY(o, f.time), ringW, ringH);
  for (const p of puffs) {
    c.globalAlpha = Math.max(0, p.life);
    c.fillStyle = p.colour;
    const r = 4 + 9 * p.life;
    c.beginPath();
    const [x, y] = [p.x - left, p.y];
    c.moveTo(x, y - r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.quadraticCurveTo(x, y, x, y + r);
    c.quadraticCurveTo(x, y, x - r, y);
    c.quadraticCurveTo(x, y, x, y - r);
    c.fill();
  }
  c.globalAlpha = 1;
}
