import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: true,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:" + (process.env.WEB_PORT ?? "3000"),
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
  },
});
