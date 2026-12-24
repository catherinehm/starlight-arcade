import { expect, type Page, test } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const drawer = (page: Page) => page.locator(".drawer");
const art = (page: Page) => page.getByTestId("character").innerHTML();
const zone = (page: Page, name: string) => page.locator(`[data-testid=character] [data-zone=${name}]`).evaluateAll((all) => all.map((z) => z.outerHTML).join(""));
/** Colours are mixed in the background, so wait until the drawing stops changing. */
const settled = async (page: Page) => {
  await page.waitForTimeout(400);
  await expect.poll(async () => { const now = await art(page); await page.waitForTimeout(150); return now.length > 900 && now === (await art(page)); }).toBe(true);
  return art(page);
};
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
  await settled(page);
  const before = await Promise.all(others.map((z) => zone(page, z)));
  await button(page, "neon cyan").tap();
  await expect.poll(() => zone(page, "bangs")).toContain("#2BEAFB");
  expect(await Promise.all(others.map((z) => zone(page, z)))).toEqual(before);
});

test("eyes, cheeks and lips each change, then undo and erase", async ({ page }) => {
  await start(page);
  const plain = await settled(page);
  await button(page, "Eyes").tap();
  await button(page, "Liner wing").tap();
  await button(page, "violet").tap();
  await button(page, "Eye sparkles").tap();
  await expect.poll(() => art(page)).toContain("#7C46D6");
  const eyes = await settled(page);
  await button(page, "Cheeks").tap();
  await button(page, "rose").tap();
  await button(page, "Cheek heart").tap();
  await button(page, "Lips").tap();
  await button(page, "Lips lipstick").tap();
  await button(page, "ruby red").tap();
  await expect.poll(() => art(page)).toContain("#CC1B3E");
  await button(page, "Undo").tap();
  await expect.poll(() => art(page)).not.toContain("#CC1B3E");
  await button(page, "Erase").tap();
  await button(page, "Cheeks").tap();
  await button(page, "Erase").tap();
  await expect.poll(() => art(page)).toBe(eyes);
  await button(page, "Eyes").tap();
  await button(page, "Erase").tap();
  await expect.poll(() => art(page)).toBe(plain);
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

test("touching her hair opens the colours for that part", async ({ page }) => {
  await start(page);
  await button(page, "Eyes").tap();
  await settled(page);
  const box = (await page.getByTestId("character").boundingBox())!;
  for (const [x, y, name] of [[0.4, 0.32, "Fringe"], [0.12, 0.82, "Tips"], [0.2, 0.42, "Crown"]] as const) {
    await page.touchscreen.tap(box.x + box.width * x, box.y + box.height * y);
    await expect(button(page, name)).toHaveAttribute("aria-pressed", "true");
  }
});

test("accessories can be worn, moved, coloured and taken off, and are saved with the look", async ({ page }) => {
  await start(page);
  await button(page, "Accessories").tap();
  for (const name of ["Bow", "Tiara", "Heart glasses", "Crown"]) await button(page, name).tap();
  // The crown takes the tiara's place.
  await expect(page.locator(".worn")).toHaveCount(3);
  await button(page, "Accessory colour #5FC9C3").tap();
  await button(page, "Bigger").tap();
  await button(page, "Remove").tap();
  await expect(page.locator("[data-accessory=crown]")).toHaveCount(0);
  const bow = page.locator("[data-accessory=bow]");
  const from = (await bow.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 60, from.y + from.height / 2 + 30, { steps: 5 });
  await page.mouse.up();
  expect((await bow.boundingBox())!.x - from.x).toBeGreaterThan(40);
  await button(page, "Hair Colour").tap();
  await button(page, "Showcase").tap();
  await button(page, "Skip").tap();
  await button(page, "Look 1").tap();
  await button(page, "Edit").tap();
  await expect(page.locator(".worn")).toHaveCount(2);
});

test("every face and makeup drawer opens on an iPhone, again and again", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("crash", () => errors.push("the page crashed"));
  await page.setViewportSize({ width: 874, height: 402 });
  await start(page);
  for (let round = 0; round < 2; round++)
    for (const tool of ["Hair Style", "Eyes", "Cheeks", "Lips", "Accessories", "Hair Colour"]) {
      await button(page, tool).tap();
      await expect(page.locator(".drawer")).toHaveAttribute("aria-label", `${tool} drawer`);
      await expect(page.locator(".drawer svg, .drawer .swatch").first()).toBeVisible();
    }
  expect(errors).toEqual([]);
});
