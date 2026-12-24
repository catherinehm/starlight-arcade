import { expect, type Page, test } from "@playwright/test";

const nailArt = (page: Page) => page.locator(".nail-art").evaluateAll((all) => all.map((n) => n.innerHTML));
const open = async (page: Page) => {
  await page.goto("");
  await page.getByRole("button", { name: "Nail Salon" }).tap();
  await expect(page.getByTestId("hand")).toBeVisible();
};
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
/** Opens a drawer, chooses one thing and checks that the drawer folds away again. */
const pick = async (page: Page, drawer: string, choice: string) => {
  await button(page, drawer).tap();
  await page.locator(".drawer").getByRole("button", { name: choice, exact: true }).tap();
  await expect(page.locator(".drawer")).toHaveCount(0);
};
/** The salon opens on a decorated set; New gives five plain nails. */
const openPlain = async (page: Page) => {
  await open(page);
  await button(page, "Shelf").tap();
  await button(page, "New").tap();
  await expect(page.getByTestId("hand")).toBeVisible();
  await expect(page.locator("[data-sticker]")).toHaveCount(0);
};

test("colour, pattern and sticker change only the selected nail; undo and erase work", async ({ page }) => {
  await openPlain(page);
  const plain = await nailArt(page);
  await page.locator('[data-nail="1"]').tap();
  await pick(page, "Colours", "ruby red");
  const red = await nailArt(page);
  expect(red.map((n, i) => n !== plain[i])).toEqual([false, true, false, false, false]);

  await pick(page, "Patterns", "hearts");
  await button(page, "Change pattern colour 1").tap();
  await button(page, "neon cyan").tap();
  await expect(page.locator(".drawer")).toHaveCount(0);
  const hearts = await nailArt(page);
  expect(hearts[1]).toContain("#3FE0EA");
  expect(hearts.filter((n, i) => n !== red[i])).toHaveLength(1);

  await button(page, "Stickers").tap();
  await page.getByLabel("Stickers drawer").getByRole("button", { name: "unicorn", exact: true }).tap();
  await expect(page.locator('[data-nail="1"] [data-sticker="unicorn"]')).toHaveCount(1);
  await expect(page.locator("[data-sticker]")).toHaveCount(1);

  await button(page, "Undo").tap();
  await expect(page.locator("[data-sticker]")).toHaveCount(0);
  await button(page, "Undo").tap();
  expect((await nailArt(page))[1]).not.toContain("#3FE0EA");
  await button(page, "Erase").tap();
  expect(await nailArt(page)).toEqual(plain);
});

test("only one drawer is open, each scrolls and holds the full library", async ({ page }) => {
  await open(page);
  await expect(page.locator(".drawer")).toHaveCount(0);
  for (const [tool, item, min] of [["Colours", ".swatch", 30], ["Patterns", ".option", 16], ["Stickers", ".option", 30], ["Shapes", ".option", 5]] as const) {
    await button(page, tool).tap();
    await expect(page.locator(".drawer")).toHaveCount(1);
    await expect(page.locator(".drawer")).toHaveAttribute("aria-label", `${tool} drawer`);
    expect(await page.locator(`.drawer ${item}`).count()).toBeGreaterThanOrEqual(min);
    if (min > 5) expect(await page.locator(".drawer-scroll").evaluate((d) => d.scrollHeight > d.clientHeight)).toBe(true);
  }
  await button(page, "Shapes").tap();
  await expect(page.locator(".drawer")).toHaveCount(0);
});

for (const [device, width, height] of [["iPad", 1080, 750], ["iPhone", 874, 402]] as const) {
  test(`every nail takes a colour, a pattern, a sticker and a shape on ${device}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openPlain(page);
    const plain = await nailArt(page);
    for (let i = 0; i < 5; i++) {
      const nail = page.locator(`[data-nail="${i}"]`);
      const box = (await nail.locator(".nail-art").boundingBox())!;
      // The nails are the biggest thing on screen, and none is hidden behind a button.
      expect(box.height).toBeGreaterThan(height * 0.15);
      await nail.tap();
      await pick(page, "Colours", "ruby red");
      await pick(page, "Patterns", "hearts");
      await pick(page, "Shapes", "almond");
      await pick(page, "Stickers", "star");
      await expect(nail.locator("[data-sticker=star]")).toHaveCount(1);
      // The hand glides back to full size first; hover waits until it is still.
      await nail.locator("[data-sticker=star]").hover();
      const sticker = (await nail.locator("[data-sticker=star]").boundingBox())!;
      const [x, y] = [sticker.x + sticker.width / 2, sticker.y + sticker.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + (i ? -14 : 14), { steps: 4 });
      await page.mouse.up();
      await expect.poll(async () => Math.abs((await nail.locator("[data-sticker=star]").boundingBox())!.y - sticker.y)).toBeGreaterThan(6);
    }
    await expect(page.locator("[data-sticker=star]")).toHaveCount(5);
    expect((await nailArt(page)).every((art, i) => art !== plain[i])).toBe(true);
  });
}

test("a sticker can be dragged, resized and removed", async ({ page }) => {
  await openPlain(page);
  await button(page, "Stickers").tap();
  await button(page, "star").tap();
  await page.waitForTimeout(500);
  const sticker = page.locator("[data-sticker=star]");
  const from = (await sticker.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 5, from.y + from.height / 2 - 70, { steps: 5 });
  await page.mouse.up();
  await expect.poll(async () => from.y - (await sticker.boundingBox())!.y).toBeGreaterThan(50);
  const moved = (await sticker.boundingBox())!;
  await button(page, "Bigger sticker").tap();
  await expect.poll(async () => (await sticker.boundingBox())!.width).toBeGreaterThan(moved.width);
  await button(page, "Remove sticker").tap();
  await expect(sticker).toHaveCount(0);
});

test("the catwalk saves to the Shop Shelf, which survives reopening and can be edited", async ({ page }) => {
  await openPlain(page);
  await pick(page, "Colours", "emerald");
  await button(page, "Catwalk").tap();
  await expect(page.getByRole("dialog", { name: "Catwalk" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Nail design 1" })).toBeVisible({ timeout: 9000 });
  await page.reload();
  await button(page, "Shelf").tap();
  await page.getByRole("button", { name: "Nail design 1" }).tap();
  await button(page, "Edit").tap();
  expect((await nailArt(page))[2]).toContain("#0A8263");
  await button(page, "Shelf").tap();
  await button(page, "New").tap();
  expect((await nailArt(page))[2]).not.toContain("#0A8263");
  await button(page, "Catwalk").tap();
  await button(page, "Skip").tap();
  await expect(page.getByRole("button", { name: "Nail design 2" })).toBeVisible();
});
