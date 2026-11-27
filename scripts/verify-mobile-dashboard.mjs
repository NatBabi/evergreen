import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const PORT = 3048;
const BASE_URL = `http://localhost:${PORT}`;
const ARTIFACT_DIR = "C:/Users/HP/.gemini/antigravity/brain/26afd6ee-66b7-4796-a65d-4d125fa08a06";

async function run() {
  console.log("Launching browser for mobile admin dashboard verification...");
  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();

    console.log("Logging in on mobile...");
    await page.goto(`${BASE_URL}/admin/login`, { waitUntil: "domcontentloaded" });
    await page.fill('input[type="email"]', "ntile312@gmail.com");
    await page.fill('input[type="password"]', "Evergreen2026!");

    await Promise.all([
      page.waitForURL("**/admin/plants", { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);

    await page.waitForSelector('h1:has-text("Welcome Back")', { timeout: 10000 });
    console.log("Reached /admin/plants on mobile!");

    // Wait a brief moment for layout/animations
    await page.waitForTimeout(1000);

    // Take full page mobile screenshot
    const mobilePath = path.join(ARTIFACT_DIR, "admin-dashboard-mobile.png");
    await page.screenshot({ path: mobilePath, fullPage: true });
    console.log(`Saved mobile screenshot: ${mobilePath}`);

    // Click hamburger button to open mobile drawer
    console.log("Opening mobile drawer...");
    const menuBtn = page.locator('button[aria-label="Toggle Navigation Drawer"]');
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
      await page.waitForSelector("text=Nursery Operations", { timeout: 5000 });
      await page.waitForTimeout(500);
      const drawerPath = path.join(ARTIFACT_DIR, "admin-dashboard-mobile-drawer.png");
      await page.screenshot({ path: drawerPath });
      console.log(`Saved mobile drawer screenshot: ${drawerPath}`);
    }

    console.log("Mobile verification complete!");
  } catch (err) {
    console.error("Mobile verification error:", err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

run();
