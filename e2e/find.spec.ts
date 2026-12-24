import { expect, type Page, test } from "@playwright/test";

const wanted = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("starlight.find.nail-salon")!));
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
