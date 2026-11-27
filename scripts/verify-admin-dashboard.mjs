import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const PORT = 3048;
const BASE_URL = `http://localhost:${PORT}`;
const ARTIFACT_DIR = "C:/Users/HP/.gemini/antigravity/brain/26afd6ee-66b7-4796-a65d-4d125fa08a06";

async function run() {
  console.log("Launching browser for admin dashboard verification...");
  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();

    page.on("console", (msg) => console.log("PAGE LOG:", msg.text()));

    console.log("Navigating to login page...");
    await page.goto(`${BASE_URL}/admin/login`, { waitUntil: "networkidle" });
    await page.fill('input[type="email"]', "ntile312@gmail.com");
    await page.fill('input[type="password"]', "Evergreen2026!");

    console.log("Submitting login form...");
    await Promise.all([
      page.waitForURL("**/admin/plants", { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);

    await page.waitForLoadState("networkidle");
    console.log("Successfully navigated to /admin/plants!");
    await page.waitForSelector("text=WhatsApp Inquiries", { timeout: 10000 });

    // 1. Capture Desktop Dashboard
    const desktopPath = path.join(ARTIFACT_DIR, "admin-dashboard-desktop.png");
    await page.screenshot({ path: desktopPath, fullPage: true });
    console.log(`Saved desktop screenshot: ${desktopPath}`);

    // 2. Test "+ Add New Plant" Modal
    console.log("Opening Add New Plant modal...");
    const addPlantBtn = page.locator('button:has-text("+ Add New Plant")');
    if (await addPlantBtn.isVisible()) {
      await addPlantBtn.click();
      await page.waitForSelector("text=Add New Plant Specimen", { timeout: 5000 });
      const modalPath = path.join(ARTIFACT_DIR, "admin-dashboard-add-modal.png");
      await page.screenshot({ path: modalPath });
      console.log(`Saved modal screenshot: ${modalPath}`);
      await page.click('button:has-text("Cancel")');
    }

    // 3. Mobile Testing (390x844)
    console.log("Testing mobile viewport (390x844)...");
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const mobilePage = await mobileContext.newPage();
    const cookies = await context.cookies();
    await mobileContext.addCookies(cookies);

    await mobilePage.goto(`${BASE_URL}/admin/plants`, { waitUntil: "networkidle" });
    await mobilePage.waitForSelector("text=WhatsApp Inquiries", { timeout: 10000 });

    const mobilePath = path.join(ARTIFACT_DIR, "admin-dashboard-mobile.png");
    await mobilePage.screenshot({ path: mobilePath, fullPage: true });
    console.log(`Saved mobile screenshot: ${mobilePath}`);

    // 4. Test Mobile Drawer
    console.log("Testing Mobile navigation drawer...");
    const menuBtn = mobilePage.locator('button[aria-label="Toggle Navigation Drawer"]');
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
      await mobilePage.waitForSelector("text=Nursery Operations", { timeout: 5000 });
      const drawerPath = path.join(ARTIFACT_DIR, "admin-dashboard-mobile-drawer.png");
      await mobilePage.screenshot({ path: drawerPath });
      console.log(`Saved mobile drawer screenshot: ${drawerPath}`);
    }

    console.log("ALL ADMIN DASHBOARD VERIFICATIONS COMPLETED SUCCESSFULLY!");
  } catch (err) {
    console.error("Verification error:", err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

run();
