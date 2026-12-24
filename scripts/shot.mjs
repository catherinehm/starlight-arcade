// Quick look at a screen: node scripts/shot.mjs <hash-route> <file> [js to run]
import { webkit } from "@playwright/test";
const [route = "", file = "shot", js] = process.argv.slice(2);
const browser = await webkit.launch();
const page = await browser.newPage({ viewport: { width: Number(process.env.W ?? 1080), height: Number(process.env.H ?? 750) } });
page.setDefaultTimeout(4000);
page.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
page.on("console", (m) => m.type() === "error" && console.log("CONSOLE", m.text()));
await page.goto(`${process.env.BASE_URL ?? "http://localhost:4173"}/starlight-arcade/#/${route}`);
await page.waitForTimeout(500);
if (js) await new Function("page", `return (async()=>{${js}})()`)(page);
await page.waitForTimeout(400);
await page.screenshot({ path: `shots/${file}.png` });
await browser.close();
