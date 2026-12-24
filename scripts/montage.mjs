// Put several shots on one page: node scripts/montage.mjs out a b c d
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
const [out, ...names] = process.argv.slice(2);
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: Math.ceil(names.length / 2) * 502 } });
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:1fr 1fr;gap:2px">${names.map((n) => `<img style="width:719px" src="data:image/png;base64,${readFileSync(`shots/${n}.png`, "base64")}">`).join("")}`);
await p.screenshot({ path: `shots/${out}.png` });
await b.close();
