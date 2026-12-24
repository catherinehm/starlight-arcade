import { expect, type Page, test } from "@playwright/test";

/** Every kind of screen, and something that shows it has really loaded. */
const SCREENS: [route: string, ready: string][] = [
  ["", ".tile"],
  ["memory-cards", ".level-card"],
  ["memory-cards/1", "button[aria-label]:not(.home)"],
  ["nail-salon", "main svg"],
  ["hair-makeup", "main svg"],
  ["paint-by-numbers", ".level-card"],
  ["paint-by-numbers/free", "main svg"],
  ["paint-by-numbers/house", "main svg"],
  ["unicorn-flying", ".level-card"],
  ["unicorn-flying/1", "canvas[data-y]"],
  ["maths", "main svg"],
  ["find-game", ".level-card"],
  ["find-game/bakery", "[data-item]"],
];
const open = async (page: Page, [route, ready]: [string, string]) => {
  await page.evaluate((hash) => { location.hash = hash; }, `#/${route}`);
  await expect(page.locator(ready).first(), route || "home").toBeVisible();
  await expect(page.locator("main")).toHaveCount(1);
};

test("every game opens with no internet, and nothing is ever fetched from another site", async ({ page, context, baseURL }) => {
  const outside: string[] = [];
  const errors: string[] = [];
  page.on("request", (r) => !r.url().startsWith(baseURL!) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("");
  // Loaded once: wait until the whole app has been stored on the iPad.
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  expect(await page.evaluate(() => fetch("https://example.com", { mode: "no-cors" }).then(() => "online", () => "offline"))).toBe("offline");
  outside.length = 0;
  for (const screen of SCREENS) await open(page, screen);
  // A numbered picture is a separate file, so check one of those too.
  await open(page, ["paint-by-numbers", ".level-card"]);
  await page.locator(".level-card").nth(7).tap();
  await expect(page.locator("main path").first()).toBeVisible();
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
});

for (const [width, height, finger, notch] of [[1024, 690, 44, 0], [1080, 750, 44, 0], [1366, 954, 44, 0], [874, 402, 33, 59], [667, 375, 33, 0]]) {
  test(`buttons are finger sized and on screen at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("");
    // The space an iPhone's camera takes from each side.
    await page.addStyleTag({ content: `:root { --safe-left: ${notch}px; --safe-right: ${notch}px; }` });
    await page.evaluate(() => { window.dispatchEvent(new Event("resize")); });
    const problems: string[] = [];
    for (const screen of SCREENS) {
      await open(page, screen);
      problems.push(...(await page.evaluate(([route, finger, notch]) => {
        const out: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight) out.push(`${route}: the page scrolls`);
        for (const b of document.querySelectorAll<HTMLElement>("button")) {
          const r = b.getBoundingClientRect();
          if (!r.width || getComputedStyle(b).visibility === "hidden") continue;
          const name = `${route || "home"}: ${b.getAttribute("aria-label") ?? b.textContent}`;
          // Measured on screen, after scaling. 44 is Apple's smallest finger size; the approved designs set the rest. Phones show the same design smaller.
          if (Math.min(r.width, r.height) < finger - 0.5) out.push(`${name} is ${Math.round(r.width)}x${Math.round(r.height)}`);
          let scroller = b.parentElement;
          while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflow)) scroller = scroller.parentElement;
          if (!scroller && (r.left < notch - 1 || r.top < -1 || r.right > innerWidth - notch + 1 || r.bottom > innerHeight + 1)) out.push(`${name} is off screen`);
        }
        return out;
      }, [screen[0], finger, notch] as [string, number, number])));
    }
    expect(problems).toEqual([]);
  });
}
