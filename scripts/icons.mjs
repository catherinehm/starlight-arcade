// Makes the Home Screen icons in public/icons: node scripts/icons.mjs
import { chromium } from "@playwright/test";
import { icon } from "../src/shared/art/icons.ts";
import { twinklePath } from "../src/shared/art/svg.ts";
const browser = await chromium.launch({ channel: "msedge" });
for (const [file, size] of [["apple-touch-icon", 180], ["icon-192", 192], ["icon-512", 512]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  const t = [[20, 22, 10], [82, 26, 7], [17, 78, 6], [84, 80, 9]].map(([x, y, r]) => `<path d="${twinklePath(x, y, r)}" fill="#fff"/>`).join("");
  await page.setContent(`<body style="margin:0"><svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block"><rect width="100" height="100" fill="#5FC9C3"/><circle cx="50" cy="50" r="40" fill="#8FE3DC"/>${t}<g transform="translate(17 15) scale(.66)">${icon("star", { mood: "joy" })}</g></svg>`);
  await page.screenshot({ path: `public/icons/${file}.png` });
}
await browser.close();
