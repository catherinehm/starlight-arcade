// Contact sheet of every icon, for checking the artwork by eye: node scripts/sheet.mjs
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { ICON_NAMES, icon } from "../src/shared/art/icons.ts";
mkdirSync("shots", { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
await page.setContent(`<body style="margin:8px;background:#dff5f2;display:grid;grid-template-columns:repeat(13,1fr);gap:6px;font:11px sans-serif;text-align:center">${ICON_NAMES.map((n) => `<div><svg viewBox="-3 -3 106 106" width="88">${icon(n)}</svg>${n}</div>`).join("")}`);
await page.screenshot({ path: "shots/icons.png" });
await browser.close();
console.log(ICON_NAMES.length, "icons");
