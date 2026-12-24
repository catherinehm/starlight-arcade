import { expect, type Page, test } from "@playwright/test";

const arts = (page: Page) => page.locator(".memory-card").evaluateAll((cards) => cards.map((c) => (c as HTMLElement).dataset.art!));
async function solve(page: Page) {
  await expect(page.locator(".memory-card").first()).toBeVisible();
  const order = await arts(page);
  for (const art of new Set(order)) {
    for (const [i, a] of order.entries()) if (a === art) await page.locator(".memory-card").nth(i).tap();
  }
}

test("finishing a level returns to the landing page, marks it done and unlocks the next", async ({ page }) => {
  await page.goto("");
  await page.getByRole("button", { name: "Memory Cards" }).tap();
  await expect(page.locator(".level-card")).toHaveCount(11);
  await expect(page.getByRole("button", { name: /^Level 2/ })).toBeDisabled();
  await page.getByRole("button", { name: /^Level 1,/ }).tap();
  await solve(page);
  await page.getByRole("button", { name: "Done" }).tap();
  const first = page.getByRole("button", { name: /^Level 1,.*finished, play again/ });
  await expect(first.locator(".level-badge")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Level 2/ })).toBeEnabled();
  await first.tap();
  await expect(page.locator(".memory-card")).toHaveCount(6);
  await page.getByRole("button", { name: "Home", exact: true }).tap();
  await expect(page.locator(".tile")).toHaveCount(7);
});

test("a mismatch costs one heart, and no hearts means a gentle try again", async ({ page }) => {
  await page.goto("#/memory-cards/1");
  await expect(page.locator(".memory-card").first()).toBeVisible();
  const order = await arts(page);
  const other = order.findIndex((a) => a !== order[0]);
  for (let left = 5; left >= 0; left--) {
    await page.locator(".memory-card").nth(0).tap();
    await page.locator(".memory-card").nth(other).tap();
    await expect(page.getByRole("status")).toHaveAttribute("aria-label", `${left} hearts left`);
    await expect(page.locator(".memory-card.up")).toHaveCount(0);
  }
  await page.getByRole("button", { name: "Play again" }).tap();
  await expect(page.getByRole("status")).toHaveAttribute("aria-label", "6 hearts left");
});

test("bigger levels have no hearts and never end early", async ({ page }) => {
  await page.goto("#/memory-cards/3");
  await expect(page.getByRole("status")).toHaveAttribute("aria-label", "8 hearts left");
  await page.goto("#/memory-cards/4");
  await expect(page.locator(".memory-card")).toHaveCount(16);
  await expect(page.locator(".hearts")).toHaveCount(0);
  const order = await arts(page);
  const other = order.findIndex((a) => a !== order[0]);
  for (let i = 0; i < 12; i++) {
    await page.locator(".memory-card").nth(0).tap();
    await page.locator(".memory-card").nth(other).tap();
    await expect(page.locator(".memory-card.up")).toHaveCount(0);
  }
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await solve(page);
  await expect(page.getByRole("button", { name: "Done" })).toBeVisible();
});

test("levels 10 and 11 fit 50 and 80 cards on screen, freshly shuffled", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 690 });
  for (const [level, count] of [[10, 50], [11, 80]] as const) {
    await page.goto(`#/memory-cards/${level}`);
    await expect(page.locator(".memory-card")).toHaveCount(count);
    const before = await arts(page);
    await expect(page.locator(".memory-card").last()).toBeInViewport({ ratio: 1 });
    const box = (await page.locator(".memory-card").first().boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(63);
    await page.getByRole("button", { name: /Shuffle/ }).tap();
    expect(await arts(page)).not.toEqual(before);
  }
});
