import { VitePWA } from "vite-plugin-pwa";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["1z-mark.svg"],
      manifest: {
        name: "1Z วงเหล้า",
        short_name: "1Z",
        description: "เกมวงเหล้าที่เล่นด้วยกันบนมือถือเครื่องเดียว",
        lang: "th",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#191814",
        theme_color: "#191814",
        icons: [{
          src: "/1z-mark.svg",
          sizes: "any",
          type: "image/svg+xml",
          purpose: "any maskable"
        }]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,woff2,webmanifest}"],
        navigateFallback: "/index.html",
        cleanupOutdatedCaches: true
      },
      devOptions: { enabled: false }
    })
  ],
  server: { host: "0.0.0.0", forwardConsole: true },
  preview: { host: "0.0.0.0" },
  build: { target: "es2022", sourcemap: true },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    restoreMocks: true,
    clearMocks: true
  }
});
