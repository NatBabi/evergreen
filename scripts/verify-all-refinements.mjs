import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const PORT = 3048;
const BASE_URL = `http://localhost:${PORT}`;
const ARTIFACT_DIR = "C:/Users/HP/.gemini/antigravity/brain/26afd6ee-66b7-4796-a65d-4d125fa08a06";

async function run() {
  console.log("Launching browser for refinement verification...");
  const browser = await chromium.launch({ headless: true });

  try {
    // 1. Desktop Verification
    console.log("1. Desktop Dashboard testing (1440x900)...");
    const desktopContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    const page = await desktopContext.newPage();

    // Login
    await page.goto(`${BASE_URL}/admin/login`, { waitUntil: "domcontentloaded" });
    await page.fill('input[type="email"]', "ntile312@gmail.com");
    await page.fill('input[type="password"]', "Evergreen2026!");

    await Promise.all([
      page.waitForURL("**/admin/plants", { waitUntil: "domcontentloaded", timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);

    await page.waitForSelector('h1:has-text("Welcome Back")', { timeout: 10000 });
    await page.waitForTimeout(1000);

    // Capture updated desktop dashboard screenshot
    const desktopDashboardPath = path.join(ARTIFACT_DIR, "admin-dashboard-desktop-updated.png");
    await page.screenshot({ path: desktopDashboardPath, fullPage: true });
    console.log(`Saved updated desktop dashboard screenshot: ${desktopDashboardPath}`);

    // Click "Add New Plant" button to navigate to /admin/plants/new
    console.log("2. Navigating to /admin/plants/new via CTA button...");
    const addPlantLink = page.locator('a[href="/admin/plants/new"]');
    await Promise.all([
      page.waitForURL("**/admin/plants/new", { waitUntil: "domcontentloaded", timeout: 10000 }),
      addPlantLink.click(),
    ]);

    await page.waitForSelector('h1:has-text("Add New Plant Specimen")', { timeout: 10000 });
    await page.waitForTimeout(1000);

    // Capture /admin/plants/new full page screenshot
    const addPagePath = path.join(ARTIFACT_DIR, "admin-plants-new-page.png");
    await page.screenshot({ path: addPagePath, fullPage: true });
    console.log(`Saved /admin/plants/new screenshot: ${addPagePath}`);

    // 3. Mobile Verification (390x844)
    console.log("3. Mobile testing (390x844)...");
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const mobilePage = await mobileContext.newPage();
    const cookies = await desktopContext.cookies();
    await mobileContext.addCookies(cookies);

    await mobilePage.goto(`${BASE_URL}/admin/plants`, { waitUntil: "domcontentloaded" });
    await mobilePage.waitForSelector('h1:has-text("Welcome Back")', { timeout: 10000 });
    await mobilePage.waitForTimeout(800);

    const mobileDashboardPath = path.join(ARTIFACT_DIR, "admin-dashboard-mobile-updated.png");
    await mobilePage.screenshot({ path: mobileDashboardPath, fullPage: true });
    console.log(`Saved updated mobile dashboard screenshot: ${mobileDashboardPath}`);

    // Open mobile drawer
    const menuBtn = mobilePage.locator('button[aria-label="Toggle Navigation Drawer"]');
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
      await mobilePage.waitForSelector("text=Nursery Operations", { timeout: 5000 });
      await mobilePage.waitForTimeout(500);
      const mobileDrawerPath = path.join(ARTIFACT_DIR, "admin-dashboard-mobile-drawer-updated.png");
      await mobilePage.screenshot({ path: mobileDrawerPath });
      console.log(`Saved updated mobile drawer screenshot: ${mobileDrawerPath}`);
    }

    console.log("ALL VERIFICATIONS COMPLETED WITH CODE 0!");
  } catch (err) {
    console.error("Verification failed:", err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

run();
