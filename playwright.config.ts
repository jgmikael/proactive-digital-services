import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "demo.spec.ts",
  use: { baseURL: process.env.DEMO_URL || "http://127.0.0.1:4162/" },
  webServer: process.env.DEMO_URL
    ? undefined
    : {
        command:
          "python3 -m http.server 4162 --bind 127.0.0.1 --directory dist",
        port: 4162,
      },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 960 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 } } },
  ],
});
