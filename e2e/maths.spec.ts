import { expect, test } from "@playwright/test";

const KINDS = { Add: /\+/, "Take away": /−/, Times: /×/, Divide: /÷/ };

test("each operation shows a sum, four answers and a matching hint", async ({ page }) => {
  await page.goto("");
  await page.getByRole("button", { name: "Maths" }).tap();
  for (const [name, symbol] of Object.entries(KINDS)) {
    await page.getByRole("button", { name, exact: true }).tap();
    await expect(page.getByTestId("equation")).toHaveText(symbol);
    await expect(page.locator(".answer")).toHaveCount(4);
    await page.getByRole("button", { name: "Hint" }).tap();
    await expect(page.getByRole("note", { name: "Hint" }).locator("svg").nth(1)).toBeVisible();
    await expect(page.locator(".steps")).toContainText(symbol);
  }
});

test("a wrong answer explains and lets you try again; right answers build a streak", async ({ page }) => {
  await page.goto("#/maths");
  const streak = page.getByRole("progressbar", { name: "Star streak" });
  await page.locator(".answer[data-answer]").tap();
  await expect(streak).toHaveAttribute("aria-valuenow", "1");
  await expect(page.getByTestId("equation")).toContainText("?");
  const before = await page.getByTestId("equation").textContent();
  await page.locator(".answer:not([data-answer])").first().tap();
  await expect(page.getByRole("note", { name: "Hint" })).toBeVisible();
  await expect(streak).toHaveAttribute("aria-valuenow", "0");
  expect(await page.getByTestId("equation").textContent()).toBe(before);
  await page.locator(".answer[data-answer]").tap();
  await expect(page.locator(".answer.right")).toBeVisible();
  await page.reload();
  await expect(streak).toHaveAttribute("aria-valuenow", "1");
});
