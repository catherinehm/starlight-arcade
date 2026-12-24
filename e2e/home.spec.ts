import { expect, test } from "@playwright/test";
import { APP_NAME } from "../src/app/config";

const TITLES = ["Memory Cards", "Nail Salon", "Hair & Makeup", "Paint by Numbers", "Unicorn Flying", "Maths", "Find Game"];

test("banner and all seven tiles fit without scrolling", async ({ page }) => {
  for (const size of [{ width: 1024, height: 690 }, { width: 1080, height: 750 }, { width: 1366, height: 954 }]) {
    await page.setViewportSize(size);
    await page.goto("");
    await expect(page.getByRole("heading", { name: APP_NAME })).toBeVisible();
    for (const title of TITLES) await expect(page.getByRole("button", { name: title })).toBeInViewport({ ratio: 1 });
  }
  expect(await page.title()).toBe(APP_NAME);
});

test("each tile opens its game and Home returns", async ({ page }) => {
  await page.goto("");
  for (const title of TITLES) {
    await page.getByRole("button", { name: title }).tap();
    await expect(page.getByRole("button", { name: title })).toBeHidden();
    await page.getByRole("button", { name: "Home", exact: true }).tap();
    await expect(page.getByRole("heading", { name: APP_NAME })).toBeVisible();
  }
});

test("music stays off after reopening", async ({ page }) => {
  await page.goto("");
  await page.getByRole("button", { name: "Settings" }).tap();
  await expect(page.getByRole("switch", { name: "Music" })).toBeChecked();
  await page.getByRole("switch", { name: "Music" }).tap();
  await page.reload();
  await page.getByRole("button", { name: "Settings" }).tap();
  await expect(page.getByRole("switch", { name: "Music" })).not.toBeChecked();
  await expect(page.getByRole("switch", { name: "Sounds" })).toBeChecked();
});

test("portrait shows the turn-your-iPad picture", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("");
  await expect(page.getByRole("alert")).toBeVisible();
});
