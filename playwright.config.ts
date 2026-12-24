import { defineConfig } from "@playwright/test";

const ipad = { viewport: { width: 1080, height: 750 }, hasTouch: true, baseURL: "http://localhost:4173/starlight-arcade/" };
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 3,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { ...ipad, trace: "retain-on-failure" },
  projects: [{ name: "ipad-safari", use: { browserName: "webkit" } }],
  webServer: { command: "npm run preview -- --port 4173 --strictPort", url: "http://localhost:4173/starlight-arcade/", reuseExistingServer: !process.env.CI },
});
