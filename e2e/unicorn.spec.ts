import { expect, type Page, test } from "@playwright/test";

const height = async (page: Page) => Number(await page.getByTestId("sky").getAttribute("data-y"));
const hold = async (page: Page, name: string, ms: number) => {
  const box = (await page.getByRole("button", { name, exact: true }).boundingBox())!;
  await page.mouse.move(box.x + 60, box.y + 60);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  const y = await height(page);
  await page.mouse.up();
  return y;
};

test("levels unlock in order, and holding Up or Down moves the unicorn", async ({ page }) => {
  await page.goto("");
  await page.getByRole("button", { name: "Unicorn Flying" }).tap();
  await expect(page.locator(".level-card")).toHaveCount(3);
  await expect(page.getByRole("button", { name: /^Level 2/ })).toBeDisabled();
  await expect(page.getByRole("button", { name: /^Level 3/ })).toBeDisabled();
  await page.getByRole("button", { name: /^Level 1/ }).tap();
  await expect(page.getByTestId("sky")).toHaveAttribute("data-y", /\d/);
  const start = await height(page);
  const top = await hold(page, "Up", 450);
  expect(top).toBeLessThan(start - 40);
  expect(await hold(page, "Down", 700)).toBeGreaterThan(top + 60);
});

test("reaching the end brings the friends, a celebration and the next level", async ({ page }) => {
  // The whole flight is played, but its frames follow each other without waiting for the screen.
  // The sky is not painted here: test computers have no graphics chip, and the other tests draw it.
  await page.addInitScript(() => {
    CanvasRenderingContext2D.prototype.drawImage = () => undefined;
    let now = 0;
    const { port1, port2 } = new MessageChannel();
    let queue: FrameRequestCallback[] = [];
    let waiting = false;
    const wake = () => {
      if (!waiting) port2.postMessage(0);
      waiting = true;
    };
    port1.onmessage = () => {
      for (let i = 0; i < 12; i++) {
        const ready = queue;
        queue = [];
        now += 99;
        ready.forEach((run) => run(now));
      }
      waiting = false;
      if (queue.length) wake();
    };
    window.requestAnimationFrame = (run) => {
      wake();
      return queue.push(run);
    };
  });
  await page.goto("#/unicorn-flying/1");
  // Nobody steers: bumps slow the flight down but it still arrives.
  await expect(page.getByRole("dialog", { name: "Friends!" })).toBeVisible({ timeout: 20_000 });
  // It goes back to the levels by itself.
  await expect(page.getByRole("button", { name: /^Level 1.*finished, play again/ })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("button", { name: /^Level 2/ })).toBeEnabled();
});

test("a slow iPad still flies at the proper speed", async ({ page }) => {
  // About eight pictures a second.
  await page.addInitScript(() => {
    window.requestAnimationFrame = (run) => window.setTimeout(() => run(performance.now()), 120);
  });
  await page.goto("#/unicorn-flying/1");
  await expect(page.getByTestId("sky")).toHaveAttribute("data-y", /\d/);
  const start = await height(page);
  expect(await hold(page, "Up", 700)).toBeLessThan(start - 80);
});
