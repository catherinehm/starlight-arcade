// Contact sheet of the generated pictures: node scripts/picture-sheet.mjs [from] [to] [blank]
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
const dir = "src/games/paint-by-numbers/data";
const [from = 0, to = 12, blank] = process.argv.slice(2);
const list = JSON.parse(readFileSync(`${dir}/index.json`)).slice(+from, +to);
const draw = ({ id }) => {
  const q = JSON.parse(readFileSync(`${dir}/pictures/${id}.json`));
  const hex = Object.fromEntries(q.palette.map((c) => [c.number, c.hex]));
  return `<svg viewBox="${q.viewBox}" style="width:100%;background:#fff">${q.under}${q.regions.map((r) => `<path d="${r.path}" fill-rule="evenodd" fill="${blank ? "#fff" : (hex[r.colourNumber] ?? "#fff")}" stroke="#3E4A6B" stroke-width=".8"/>${blank ? `<text x="${r.label[0]}" y="${r.label[1]}" font-size="${Math.min(11, r.label[2] * 1.25)}" text-anchor="middle" dominant-baseline="central" fill="#6b7694" font-family="sans-serif">${r.colourNumber || ""}</text>` : ""}`).join("")}${q.details}</svg>`;
};
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1480, height: 1000 } });
await p.setContent(`<body style="margin:4px;display:grid;grid-template-columns:repeat(${blank ? 3 : 4},1fr);gap:6px">${list.map(draw).join("")}`);
await p.screenshot({ path: `shots/pics-${from}${blank ? "b" : ""}.png`, fullPage: true });
await b.close();
