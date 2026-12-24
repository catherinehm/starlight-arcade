import { expect, type Page, test } from "@playwright/test";

const wanted = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("starlight.find.nail-salon")!));
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
/** Taps the middle of the first few objects still to find in this stage. */
async function findSome(page: Page, count: number) {
  for (let i = 0; i < count; i++) {
    const spot = await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem("starlight.find.nail-salon")!);
      const ids = (state.stage === 1 ? state.stage1Targets : state.bonusTargets).map((t: { itemId: string }) => t.itemId);
      const next = [...document.querySelectorAll<SVGGElement>("[data-item]")].find((g) => ids.includes(g.dataset.item!) && g.dataset.found === "false")!;
      const { x, y } = new DOMPoint(50, 50).matrixTransform(next.getScreenCTM()!);
      return { x, y };
    });
    await page.touchscreen.tap(spot.x, spot.y);
  }
}

test("the landing page offers 20 scenes", async ({ page }) => {
  await page.goto("");
  await page.getByRole("button", { name: "Find Game" }).tap();
  await expect(page.locator(".level-card")).toHaveCount(20);
  expect(await page.locator(".level-card:disabled").count()).toBe(0);
});

test("stage 1, bonus +2, done, then play again or Scramble", async ({ page }) => {
  await page.goto("#/find-game/nail-salon");
  await expect(page.locator("[data-item]").first()).toBeAttached();
  expect(await page.locator("[data-item]").count()).toBeGreaterThan(100);
  await expect(page.getByRole("button", { name: "Scramble" })).toBeDisabled();
  await findSome(page, 3);
  await expect(page.getByText(/^[1-3]\/5$/).first()).toBeVisible();

  // Leaving half way keeps what was found.
  await page.getByRole("button", { name: "Home" }).tap();
  await page.goto("#/find-game/nail-salon");
  await expect(page.locator('[data-found="true"]')).toHaveCount(3);

  await findSome(page, 7);
  await expect(page.getByLabel("Bonus", { exact: true }).getByText("0/1")).toHaveCount(2);
  const first = await wanted(page);
  expect(first.stage).toBe(2);
  await findSome(page, 2);
  await expect(page.getByRole("dialog", { name: "You found them!" })).toBeVisible();
  await page.getByRole("button", { name: "Done" }).tap();

  const card = page.getByRole("button", { name: "Nail Salon, finished, play again" });
  await card.tap();
  await page.getByRole("dialog").getByRole("button", { name: "Play again" }).tap();
  const again = await wanted(page);
  expect(again.scrambleSeed).toBe(first.scrambleSeed);
  await expect(page.locator('[data-found="true"]')).toHaveCount(0);
  await page.locator(".find-tray").getByRole("button", { name: "Scramble" }).tap();
  await expect.poll(async () => (await wanted(page)).scrambleSeed).not.toBe(first.scrambleSeed);
  expect((await wanted(page)).stage).toBe(1);
});

test("a hint sparkles after a quiet while, and wrong taps cost nothing", async ({ page }) => {
  await page.clock.install();
  await page.goto("#/find-game/beach");
  await expect(page.locator("[data-item]").first()).toBeAttached();
  await page.touchscreen.tap(540, 40);
  await expect(page.locator('[data-found="true"]')).toHaveCount(0);
  await page.clock.fastForward(15_000);
  await expect(page.getByTestId("hint")).toHaveCount(0);
  await page.clock.fastForward(6_000);
  await expect(page.getByTestId("hint")).toBeVisible();
});

test("two fingers zoom into the room, one finger slides it, and finding still works", async ({ page }) => {
  await page.setViewportSize({ width: 874, height: 402 });
  await page.goto("#/find-game/nail-salon");
  await expect(page.locator("[data-item]").first()).toBeAttached();
  const layer = page.locator(".find-pinch");
  const transform = () => layer.evaluate((el) => { const m = new DOMMatrix(getComputedStyle(el).transform); return { x: m.e, y: m.f, k: m.a }; });
  const fingers = (moves: [type: string, id: number, x: number, y: number][]) => page.getByTestId("scene").evaluate((el, all) => {
    for (const [type, id, x, y] of all) el.dispatchEvent(new PointerEvent(type, { pointerId: id, isPrimary: id === 21, clientX: x, clientY: y, bubbles: true, pointerType: "touch" }));
  }, moves);
  await fingers([["pointerdown", 21, 400, 160], ["pointerdown", 22, 460, 160], ["pointermove", 22, 500, 160], ["pointermove", 22, 540, 160], ["pointerup", 21, 400, 160], ["pointerup", 22, 540, 160]]);
  await expect.poll(async () => (await transform()).k).toBeGreaterThan(2);
  await expect(page.locator('[data-found="true"]')).toHaveCount(0);
  const before = await transform();
  await fingers([["pointerdown", 21, 400, 160], ["pointermove", 21, 380, 150], ["pointermove", 21, 330, 130], ["pointerup", 21, 330, 130]]);
  await expect.poll(async () => (await transform()).x).toBeLessThan(before.x - 40);
  await expect.poll(async () => (await transform()).y).toBeLessThan(before.y - 10);
  // Tap something that is on screen while zoomed in.
  const spot = await page.evaluate(() => {
    const ids = JSON.parse(localStorage.getItem("starlight.find.nail-salon")!).stage1Targets.map((t: { itemId: string }) => t.itemId);
    const svg = document.querySelector(".find-scene svg")!.getBoundingClientRect();
    return [...document.querySelectorAll<SVGGElement>("[data-item]")].filter((g) => ids.includes(g.dataset.item!)).map((g) => { const r = g.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: svg.width }; }).find((p) => document.elementFromPoint(p.x, p.y)?.closest(".find-scene"));
  });
  if (spot) {
    await page.touchscreen.tap(spot.x, spot.y);
    await expect(page.locator('[data-found="true"]')).toHaveCount(1);
  }
  await button(page, "See the whole room").tap();
  await expect.poll(transform).toEqual({ x: 0, y: 0, k: 1 });
  await findSome(page, 2);
  await expect(page.locator('[data-found="true"]')).toHaveCount(spot ? 3 : 2);
});
