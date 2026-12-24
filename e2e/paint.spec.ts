import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const viewBox = async (page: Page) => (await page.getByTestId("picture").getAttribute("viewBox"))!.split(" ").map(Number);
/** Tap a region's own middle, in screen pixels. */
const tapLabel = async (page: Page, [x, y]: number[]) => {
  const p = await page.getByTestId("picture").evaluate((svg, q) => { const s = new DOMPoint(q[0], q[1]).matrixTransform((svg as SVGSVGElement).getScreenCTM()!); return [s.x, s.y]; }, [x, y]);
  await page.touchscreen.tap(p[0], p[1]);
};

test("the landing page offers 25 pictures; plus, minus and drag move the picture", async ({ page }) => {
  await page.goto("");
  await button(page, "Paint by Numbers").tap();
  await expect(page.locator(".level-card")).toHaveCount(25);
  await button(page, "Unicorn Meadow").tap();
  await button(page, "Zoom in").tap();
  await button(page, "Zoom in").tap();
  const zoomed = await viewBox(page);
  expect(zoomed[2]).toBeLessThan(200);
  await page.mouse.move(500, 400);
  await page.mouse.down();
  await page.mouse.move(400, 340, { steps: 4 });
  await page.mouse.up();
  // Dragging redraws on the next frame, so wait for it.
  await expect.poll(async () => (await viewBox(page))[0]).toBeGreaterThan(zoomed[0]);
  await expect.poll(async () => (await viewBox(page))[1]).toBeGreaterThan(zoomed[1]);
  await button(page, "Zoom out").tap();
  await button(page, "Zoom out").tap();
  await expect.poll(() => viewBox(page)).toEqual([0, 0, 480, 360]);
});

test("two fingers pinch to zoom without painting", async ({ page }) => {
  await page.goto("#/paint-by-numbers/star-castle");
  await page.getByTestId("picture").evaluate((svg) => {
    const fire = (type: string, id: number, x: number, y: number) => svg.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true, pointerType: "touch" }));
    fire("pointerdown", 11, 400, 400);
    fire("pointerdown", 12, 500, 400);
    for (let i = 1; i <= 10; i++) { fire("pointermove", 11, 400 - i * 10, 400); fire("pointermove", 12, 500 + i * 10, 400); }
    fire("pointerup", 11, 300, 400);
    fire("pointerup", 12, 600, 400);
  });
  await expect.poll(async () => (await viewBox(page))[2]).toBeLessThan(180);
  expect((await viewBox(page))[2]).toBeGreaterThan(140);
  await expect(page.locator(".filled")).toHaveCount(0);
});

for (const [device, width, height] of [["iPad", 1080, 750], ["iPhone", 874, 402]] as const) test(`wrong colour wobbles; every colour paints and finishes the picture on ${device}`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  const id = "rainbow-friends";
  const picture = JSON.parse(readFileSync(`src/games/paint-by-numbers/data/pictures/${id}.json`, "utf8"));
  await page.goto(`#/paint-by-numbers/${id}`);
  const biggest = [...picture.regions].sort((a, b) => b.label[2] - a.label[2]).find((r) => r.colourNumber !== 1);
  await tapLabel(page, biggest.label);
  await expect(page.locator(".wobble-region")).toHaveCount(1);
  await expect(page.locator(".filled")).toHaveCount(0);
  let done = 0;
  for (const { number } of picture.palette) {
    await page.getByRole("button", { name: new RegExp(`^Colour ${number},`) }).tap();
    for (const r of picture.regions.filter((q: { colourNumber: number }) => q.colourNumber === number)) {
      await tapLabel(page, r.label);
      await expect(page.locator(".filled")).toHaveCount(++done);
    }
  }
  await button(page, "Done").tap();
  await expect(page.getByRole("button", { name: "Rainbow Friends, finished, play again" })).toBeVisible();
});

test("on a phone every number of every picture is in reach, with nothing on top of it", async ({ page }) => {
  await page.setViewportSize({ width: 874, height: 402 });
  await page.goto("#/paint-by-numbers");
  await expect(page.locator(".level-card")).toHaveCount(25);
  const ids: string[] = JSON.parse(readFileSync("src/games/paint-by-numbers/data/index.json", "utf8")).filter((x: { blank?: boolean }) => !x.blank).map((x: { id: string }) => x.id);
  for (const id of ids) {
    await page.evaluate((hash) => { location.hash = hash; }, `#/paint-by-numbers/${id}`);
    const first = JSON.parse(readFileSync(`src/games/paint-by-numbers/data/pictures/${id}.json`, "utf8"));
    await expect(page.locator("[data-region]"), id).toHaveCount(first.regions.length);
    const hidden = await page.evaluate(() => [...document.querySelectorAll(".region-number")].filter((t) => { const r = t.getBoundingClientRect(); return !document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest("[data-testid=picture]"); }).map((t) => t.textContent));
    expect(hidden, id).toEqual([]);
  }
});

test("a free painting hangs in My House, rooms slide, and it is still there after reopening", async ({ page }) => {
  await page.goto("#/paint-by-numbers");
  await button(page, "Blank Canvas").tap();
  await button(page, "Castle").tap();
  await button(page, "Fill").tap();
  await page.locator('path[data-region="1"]').first().tap({ position: { x: 20, y: 60 } });
  await button(page, "Brush").tap();
  await page.mouse.move(200, 200);
  await page.mouse.down();
  await page.mouse.move(300, 260, { steps: 6 });
  await page.mouse.up();
  await button(page, "Finished").tap();
  await expect(button(page, "Your painting")).toBeVisible();
  await page.reload();
  await expect(button(page, "Your painting")).toBeInViewport();
  await button(page, "Room to the right").tap();
  await expect(page.getByRole("region", { name: "Bedroom" })).toBeInViewport({ ratio: 0.95 });
  await expect(button(page, "Your painting")).not.toBeInViewport();
  await button(page, "Room to the left").tap();
  await expect(button(page, "Your painting")).toBeInViewport();
});
