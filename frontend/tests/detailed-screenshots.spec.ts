import fs from "node:fs";
import path from "node:path";

import { expect, test, type Page } from "@playwright/test";

const outputDir = path.resolve(process.cwd(), "..", "screenshots", "detailed");

const desktopSections = [
  "hero",
  "metrics",
  "subscription-section",
  "subscriptions-radar",
  "duplicate-clusters",
  "ai-assistant",
  "receipt-section",
  "receipt-intelligence",
  "receipt-lab",
];

const mobileSections = ["hero", "metrics", "ai-assistant", "receipt-lab"];

function ensureOutputDir() {
  fs.mkdirSync(outputDir, { recursive: true });
}

async function shotElement(page: Page, selector: string, filename: string) {
  const locator = page.locator(selector);
  await expect(locator).toBeVisible();
  await locator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await locator.screenshot({
    path: path.join(outputDir, filename),
  });
}

test.describe.configure({ mode: "serial" });

test("capture frontend sections on desktop", async ({ page }) => {
  ensureOutputDir();
  await page.setViewportSize({ width: 1600, height: 1400 });
  await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });

  for (const section of desktopSections) {
    await shotElement(page, `[data-shot="${section}"]`, `frontend-${section}.png`);
  }
});

test("capture frontend sections on mobile", async ({ page }) => {
  ensureOutputDir();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });

  for (const section of mobileSections) {
    await shotElement(
      page,
      `[data-shot="${section}"]`,
      `frontend-mobile-${section}.png`,
    );
  }
});

test("capture swagger overview and endpoints", async ({ page }) => {
  ensureOutputDir();
  await page.setViewportSize({ width: 1600, height: 1600 });
  await page.goto("http://127.0.0.1:8000/docs", { waitUntil: "networkidle" });

  await shotElement(page, ".swagger-ui", "swagger-overview-full.png");

  const operations = [
    { pathText: "/api/v1/health", filename: "swagger-health.png" },
    { pathText: "/api/v1/dashboard", filename: "swagger-dashboard.png" },
    {
      pathText: "/api/v1/subscriptions/analyze",
      filename: "swagger-subscriptions-analyze.png",
    },
    {
      pathText: "/api/v1/receipts/analyze",
      filename: "swagger-receipts-analyze.png",
    },
    {
      pathText: "/api/v1/assistant/chat",
      filename: "swagger-assistant-chat.png",
    },
  ];

  for (const operation of operations) {
    const block = page.locator(".opblock").filter({ hasText: operation.pathText }).first();
    await expect(block).toBeVisible();

    const content = block.locator(".opblock-body");
    if (!(await content.isVisible())) {
      await block.locator(".opblock-summary").click();
      await expect(content).toBeVisible();
    }

    await block.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await block.screenshot({ path: path.join(outputDir, operation.filename) });
  }

  const schemas = page.locator(".scheme-container").locator("xpath=following::section[.//h4[contains(., 'Schemas')]][1]").first();
  if (await schemas.isVisible().catch(() => false)) {
    await schemas.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await schemas.screenshot({ path: path.join(outputDir, "swagger-schemas.png") });
  }
});
