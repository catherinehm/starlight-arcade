import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";
import { APP_NAME, BASE_PATH } from "./src/app/config.ts";

export default defineConfig({
  base: BASE_PATH,
  plugins: [
    react(),
    { name: "app-name", transformIndexHtml: (html) => html.replaceAll("%APP_NAME%", APP_NAME) },
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/*.png"],
      workbox: { globPatterns: ["**/*.{js,css,html,png,jpg,webp,svg,woff2,json}"], maximumFileSizeToCacheInBytes: 6_000_000 },
      manifest: {
        name: APP_NAME,
        short_name: APP_NAME,
        description: "Seven sparkly mini games with no ads.",
        display: "fullscreen",
        orientation: "landscape",
        background_color: "#8FE3DC",
        theme_color: "#5FC9C3",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
  test: { include: ["src/**/*.test.ts"], environment: "node" },
});
