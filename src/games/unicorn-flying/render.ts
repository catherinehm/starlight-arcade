import type { Flight } from "./engine";
import { type UnicornLevelConfig, WORLD_HEIGHT } from "./levels";
import { centreY, PILLAR_WIDTH } from "./obstacles";
import type { Sprites } from "./sprites";

/** Where the unicorn sits across the screen, in world units. */
export const UNICORN_AT = 245;
export interface Puff { x: number; y: number; vx: number; vy: number; life: number; colour: string }

export function render(c: CanvasRenderingContext2D, art: Sprites, level: UnicornLevelConfig, f: Flight, puffs: Puff[], width: number, celebrate: number): void {
  const H = WORLD_HEIGHT;
  const { theme } = art;
  const left = f.x - UNICORN_AT;
  const draw = (image: HTMLCanvasElement, x: number, y: number, w: number, h: number) => c.drawImage(image, x - w / 2, y - h / 2, w, h);

  const sky = c.createLinearGradient(0, 0, 0, H);
  theme.sky.forEach((colour, i) => sky.addColorStop(i / 2, colour));
  c.fillStyle = sky;
  c.fillRect(0, 0, width, H);

  // Far things drift slowly.
  for (let i = 0; i < 9; i++) {
    const spread = width + 400;
    const x = ((((i * 293 - left * 0.18) % spread) + spread) % spread) - 200;
    const y = 50 + ((i * 137) % 330);
    const s = theme.night ? 0.12 + ((i * 7) % 5) * 0.05 : 0.5 + ((i * 7) % 5) * 0.13;
    c.globalAlpha = theme.night ? 0.6 + 0.4 * Math.sin(f.time * 2 + i) : 0.85;
    draw(art.far, x, y, 150 * s, 104 * s);
  }
  c.globalAlpha = 1;
  [[0.35, 90, 46, 260], [0.6, 48, 34, 190]].forEach(([speed, base, wave, period], i) => {
    c.fillStyle = theme.hills[i];
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= width + 20; x += 20) c.lineTo(x, H - base - wave * Math.sin((x + left * speed) / period) - wave * 0.4 * Math.sin((x + left * speed) / (period * 0.37)));
    c.lineTo(width + 20, H);
    c.fill();
  });

  const visible = (x: number, margin: number) => x - left > -margin && x - left < width + margin;
  const rings = level.obstacles.filter((o) => o.kind === "sparkle-ring" && visible(o.x, 100));
  const ringW = 72 * (level.gapSize / 184), ringH = level.gapSize * (212 / 184);
  for (const o of rings) draw(art.ringBack, o.x - left, centreY(o, f.time), ringW, ringH);

  for (const o of level.obstacles) {
    if (!visible(o.x, 160)) continue;
    const x = o.x - left;
    const y = centreY(o, f.time);
    if (o.kind === "crystal-pillar" || o.kind === "crystal-arch") {
      const [w, h, g] = [PILLAR_WIDTH, 700, level.gapSize / 2];
      c.drawImage(art.pillar, x - w / 2, y + g, w, h);
      c.save();
      c.translate(x, y - g);
      c.scale(1, -1);
      c.drawImage(art.pillar, -w / 2, 0, w, h);
      c.restore();
      if (o.kind === "crystal-arch") {
        draw(art.archTop, x, y - g - 6, 128, 37);
        draw(art.archTop, x, y + g + 6, 128, 37);
      }
    } else if (o.kind === "cloud") draw(art.cloud, x, y, 200, 123);
    else if (o.kind === "floating-island") draw(art.island, x, y + 14, 190, 182);
    else if (o.kind === "balloon") draw(art.balloon, x, y, 120, 122);
  }

  level.stars.forEach((s, i) => {
    if (f.collected.has(i) || !visible(s.x, 60)) return;
    const beat = 1 + 0.1 * Math.sin(f.time * 5 + i);
    draw(art.star, s.x - left, s.y, 46 * beat, 48 * beat);
  });

  if (visible(level.lengthPx + 420, 400)) draw(art.friends, level.lengthPx + 420 - left, 350 + 8 * Math.sin(f.time * 3), 432, 292);

  // The unicorn: flapping, tilting, and blinking gently while safe after a bump.
  const flap = [0, 1, 2, 3, 2, 1][Math.floor(f.time * 11) % 6];
  const wobble = f.time < f.safeUntil - 1.2 ? Math.sin(f.time * 26) * 0.16 : 0;
  c.save();
  c.translate(UNICORN_AT + celebrate * 120, f.y + (celebrate ? (300 - f.y) * Math.min(1, celebrate) - 40 * Math.abs(Math.sin(celebrate * 5)) : 0));
  c.rotate((f.vy / 360) * 0.22 + wobble);
  c.globalAlpha = f.time < f.safeUntil && Math.floor(f.time * 8) % 2 ? 0.6 : 1;
  c.drawImage(art.unicorn[flap], -80, -88, 150, 163);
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
