import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./.next/playwright-results",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
  },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : [
        {
          command: "node e2e/mock-api-server.cjs",
          url: "http://127.0.0.1:5000/api/health",
          reuseExistingServer: !process.env.CI,
          timeout: 30_000,
        },
        {
          command: "npm run dev -- --hostname 127.0.0.1",
          url: "http://127.0.0.1:3000",
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
          env: {
            NEXT_PUBLIC_API_URL: "http://127.0.0.1:5000",
            NEXT_PUBLIC_API_TRUSTED_ORIGINS: "http://127.0.0.1:5000",
            NEXT_PUBLIC_API_TRUSTED_HOSTNAMES: "localhost,127.0.0.1",
            NEXT_PUBLIC_LINKEDIN_URL: "https://www.linkedin.com/company/efforts-engineers",
            NEXT_PUBLIC_GOOGLE_BUSINESS_PROFILE_URL: "https://www.google.com/maps/search/?api=1&query=Efforts+Engineers",
            NEXT_PUBLIC_B2B_LISTING_URLS: "https://www.indiamart.com/efforts-engineers/",
          },
        },
      ],
});
