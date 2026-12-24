// Contact sheet of hairstyles, faces and makeup for checking by eye (needs `npm run dev`-style TS via esbuild).
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { build } from "vite";
mkdirSync("shots", { recursive: true });
writeFileSync("shots/looks-entry.ts", `export * from "../src/games/hair-makeup/character";export {HAIRSTYLES} from "../src/games/hair-makeup/data/hairstyles";export {FACES} from "../src/games/hair-makeup/data/faces";`);
await build({ configFile: false, logLevel: "error", build: { outDir: "shots/looks", lib: { entry: "shots/looks-entry.ts", formats: ["es"], fileName: "looks" } } });
const m = await import("../shots/looks/looks.js");
const zones = { base: "teal", bangs: "aqua", streaks: "hot-pink", tips: "soft-lilac", underlayer: "sunflower" };
const looks = m.HAIRSTYLES.map((h, i) => ({ ...m.freshLook(m.FACES[i % 6].id), hairstyleId: h.id, hairZones: zones }));
const liners = ["none", "thin", "wing", "cute-flick", "sparkle", "wing"];
m.FACES.forEach((f, i) => looks.push({ ...m.freshLook(f.id), makeup: i % 2 ? { eyes: { eyeshadowColour: ["violet", "teal", "gold"][i >> 1], shimmer: true, linerStyle: liners[i], sparkleAccents: true }, cheeks: { blushColour: "rose", shimmer: true, cheekStickers: [{ stickerId: "heart", x: 214, y: 380, scale: 1, rotation: 0 }, { stickerId: "heart", x: 386, y: 380, scale: 1, rotation: 0 }] }, lips: { finish: i === 1 ? "gloss" : "lipstick", colour: ["candy-pink", "ruby-red", "berry"][i >> 1], sparkle: i === 3 } } : m.freshLook(f.id).makeup }));
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1500, height: 820 } });
await p.setContent(`<body style="margin:4px;background:#dff5f2;display:grid;grid-template-columns:repeat(7,1fr);gap:4px">${looks.map((l, i) => `<svg viewBox="${m.CHARACTER_VIEWBOX}" height="265">${m.characterMarkup(l, `u${i}`)}</svg>`).join("")}`);
await p.screenshot({ path: "shots/looks.png" });
await b.close();
