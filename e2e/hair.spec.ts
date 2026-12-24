import { expect, type Page, test } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const drawer = (page: Page) => page.locator(".drawer");
const art = (page: Page) => page.getByTestId("character").innerHTML();
const zone = (page: Page, name: string) => page.locator(`[data-testid=character] [data-zone=${name}]`).evaluateAll((all) => all.map((z) => z.outerHTML).join(""));
const start = async (page: Page) => {
  await page.goto("");
  await button(page, "Hair & Makeup").tap();
  await button(page, "Face Mika").tap();
};

test("choose a face, a hairstyle and colour one section only", async ({ page }) => {
  await page.goto("");
  await button(page, "Hair & Makeup").tap();
  await expect(page.locator(".face-chip")).toHaveCount(6);
  await button(page, "Face Mika").tap();
  await button(page, "Hair Style").tap();
  for (const style of ["Space buns", "Twin tails", "Bob", "Long waves", "Braided crown", "High ponytail"]) await expect(button(page, style)).toBeAttached();
  await button(page, "Braided crown").tap();
  await button(page, "Hair Colour").tap();
  await expect(drawer(page)).toHaveCount(1);
  expect(await page.locator(".swatch").count()).toBeGreaterThanOrEqual(30);
  await button(page, "Fringe").tap();
  const others = ["base", "streaks", "tips", "underlayer"];
  const before = await Promise.all(others.map((z) => zone(page, z)));
  await button(page, "neon cyan").tap();
  expect(await zone(page, "bangs")).toContain("#2BEAFB");
  expect(await Promise.all(others.map((z) => zone(page, z)))).toEqual(before);
});

test("eyes, cheeks and lips each change, then undo and erase", async ({ page }) => {
  await start(page);
  const plain = await art(page);
  await button(page, "Eyes").tap();
  await button(page, "Liner wing").tap();
  await button(page, "violet").tap();
  await button(page, "Eye sparkles").tap();
  const eyes = await art(page);
  expect(eyes).toContain("#7C46D6");
  await button(page, "Cheeks").tap();
  await button(page, "rose").tap();
  await button(page, "Cheek heart").tap();
  await button(page, "Lips").tap();
  await button(page, "Lips lipstick").tap();
  await button(page, "ruby red").tap();
  expect(await art(page)).toContain("#CC1B3E");
  await button(page, "Undo").tap();
  expect(await art(page)).not.toContain("#CC1B3E");
  await button(page, "Erase").tap();
  await button(page, "Cheeks").tap();
  await button(page, "Erase").tap();
  expect(await art(page)).toBe(eyes);
  await button(page, "Eyes").tap();
  await button(page, "Erase").tap();
  expect(await art(page)).toBe(plain);
});

test("the showcase saves to the Lookbook, which survives reopening", async ({ page }) => {
  await start(page);
  await button(page, "Hair Style").tap();
  await button(page, "Pixie").tap();
  await button(page, "Showcase").tap();
  await expect(page.getByRole("dialog", { name: "Style Showcase" })).toBeVisible();
  await expect(button(page, "Look 1")).toBeVisible({ timeout: 8000 });
  await page.reload();
  await button(page, "Lookbook").tap();
  await button(page, "Look 1").tap();
  await button(page, "Edit").tap();
  await button(page, "Hair Style").tap();
  await expect(button(page, "Pixie")).toHaveAttribute("aria-pressed", "true");
  await button(page, "Home").tap();
  await expect(page.locator(".tile")).toHaveCount(7);
});
