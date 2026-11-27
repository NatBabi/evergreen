import { chromium } from "playwright";
import path from "path";
import fs from "fs";

const BASE_URL = "http://localhost:3000";
const ARTIFACT_DIR = "C:/Users/HP/.gemini/antigravity/brain/26afd6ee-66b7-4796-a65d-4d125fa08a06";

const results = [];
function record(name, passed, details = "") {
  results.push({ name, passed, details });
  console.log(`[${passed ? "PASS" : "FAIL"}] ${name}${details ? ` — ${details}` : ""}`);
}

async function waitForServer(url, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/admin/login`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Server did not become ready at ${url} within ${timeoutMs}ms`);
}

async function run() {
  console.log("Waiting for Next.js dev server...");
  await waitForServer(BASE_URL);
  console.log("Server ready! Launching Playwright...\n");

  const browser = await chromium.launch({ headless: true });

  try {
    // -------------------------------------------------------------
    // 1. DESKTOP: Sidebar Expand & Collapse + Overflow Check
    // -------------------------------------------------------------
    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    const page = await desktopCtx.newPage();

    await page.goto(`${BASE_URL}/admin/login`, { waitUntil: "domcontentloaded" });
    await page.fill('input[type="email"]', "ntile312@gmail.com");
    await page.fill('input[placeholder="••••••••••••"]', "admin123");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin/plants", { timeout: 25000 });
    await page.waitForSelector('h1:has-text("Welcome Back")', { timeout: 15000 });

    const sidebar = page.locator("#admin-desktop-sidebar");
    const expandedBox = await sidebar.boundingBox();
    const collapseBtn = page.locator('button[aria-label="Collapse sidebar"]');
    const isExpandedAria = await collapseBtn.getAttribute("aria-expanded");
    record(
      "Desktop sidebar initially expanded (w-72 = 288px)",
      !!expandedBox && Math.round(expandedBox.width) === 288 && isExpandedAria === "true",
      `width=${expandedBox?.width}px, aria-expanded=${isExpandedAria}`
    );

    const desktopOverflowExpanded = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    record("Desktop expanded: zero horizontal overflow", !desktopOverflowExpanded);

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, "desktop-sidebar-expanded.png"),
      fullPage: false,
    });

    // Collapse sidebar via button
    await collapseBtn.click();
    const expandBtn = page.locator('button[aria-label="Expand sidebar"]');
    await expandBtn.waitFor({ state: "visible", timeout: 5000 });
    const collapsedBox = await sidebar.boundingBox();
    const isCollapsedAria = await expandBtn.getAttribute("aria-expanded");
    record(
      "Desktop sidebar collapses via button (w-20 = 80px)",
      !!collapsedBox && Math.round(collapsedBox.width) === 80 && isCollapsedAria === "false",
      `width=${collapsedBox?.width}px, aria-expanded=${isCollapsedAria}`
    );

    // Check accessible labels in collapsed mode
    const inventoryIconLink = sidebar.locator('a[aria-label="Plant Inventory"]');
    record(
      "Collapsed sidebar preserves accessible nav aria-labels",
      await inventoryIconLink.isVisible()
    );

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, "desktop-sidebar-collapsed.png"),
      fullPage: false,
    });

    // Re-expand sidebar via button
    await expandBtn.click();
    await collapseBtn.waitFor({ state: "visible", timeout: 5000 });
    const reExpandedBox = await sidebar.boundingBox();
    record(
      "Desktop sidebar re-expands via button (288px)",
      !!reExpandedBox && Math.round(reExpandedBox.width) === 288,
      `width=${reExpandedBox?.width}px`
    );

    // -------------------------------------------------------------
    // 2. MOBILE 390x844: Responsiveness, Matrix, Filters & Drawer
    // -------------------------------------------------------------
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const cookies = await desktopCtx.cookies();
    await mobileCtx.addCookies(cookies);

    const mPage = await mobileCtx.newPage();
    await mPage.goto(`${BASE_URL}/admin/plants`, { waitUntil: "domcontentloaded" });
    await mPage.waitForSelector('h1:has-text("Welcome Back")', { timeout: 15000 });
    await mPage.waitForSelector("text=Edit details & photos", { timeout: 15000 });

    const mobileMetrics = await mPage.evaluate(() => {
      const docOverflow = document.documentElement.scrollWidth > window.innerWidth;
      const bodyScrollWidth = document.documentElement.scrollWidth;
      const innerW = window.innerWidth;

      // Check dot matrix bounding box inside its card
      const matrixHeading = Array.from(document.querySelectorAll("span")).find((el) =>
        el.textContent?.includes("Greenhouse Batch Orders")
      );
      const matrixCard = matrixHeading?.closest("div.rounded-2xl");
      let matrixFits = false;
      if (matrixCard) {
        const cardRect = matrixCard.getBoundingClientRect();
        const dots = matrixCard.querySelectorAll("div.rounded-full");
        matrixFits = Array.from(dots).every((d) => {
          const r = d.getBoundingClientRect();
          return r.left >= cardRect.left - 1 && r.right <= cardRect.right + 1;
        });
      }

      // Check all 5 filter tabs fit inside viewport without clipping
      const filterLabels = ["All", "In Stock", "Ask", "Seasonal", "Out"];
      const allFiltersVisible = filterLabels.every((lbl) => {
        const btn = Array.from(document.querySelectorAll("button")).find(
          (b) => b.textContent?.trim() === lbl
        );
        if (!btn) return false;
        const r = btn.getBoundingClientRect();
        return r.left >= 0 && r.right <= innerW;
      });

      return { docOverflow, bodyScrollWidth, innerW, matrixFits, allFiltersVisible };
    });

    record(
      "Mobile (390px) dashboard: zero horizontal overflow",
      !mobileMetrics.docOverflow,
      `scrollWidth=${mobileMetrics.bodyScrollWidth}, innerWidth=${mobileMetrics.innerW}`
    );
    record(
      "Mobile (390px) dot matrix fits without clipping",
      mobileMetrics.matrixFits
    );
    record(
      "Mobile (390px) all 5 inventory filter pills fit in viewport",
      mobileMetrics.allFiltersVisible
    );

    // Desktop sidebar must stay hidden on mobile
    record(
      "Desktop sidebar hidden on mobile (< lg)",
      !(await mPage.locator("#admin-desktop-sidebar").isVisible())
    );

    await mPage.screenshot({
      path: path.join(ARTIFACT_DIR, "mobile-390-dashboard.png"),
      fullPage: true,
    });

    // Test mobile drawer toggle open & Escape close
    const menuBtn = mPage.locator('button[aria-controls="admin-mobile-drawer"]');
    await menuBtn.click();
    const drawer = mPage.locator("#admin-mobile-drawer");
    await drawer.waitFor({ state: "visible", timeout: 5000 });
    const drawerAriaExpanded = await menuBtn.getAttribute("aria-expanded");
    record(
      "Mobile drawer opens via button (aria-expanded=true)",
      (await drawer.isVisible()) && drawerAriaExpanded === "true"
    );

    await mPage.screenshot({
      path: path.join(ARTIFACT_DIR, "mobile-390-drawer-open.png"),
      fullPage: false,
    });

    // Close with Escape key
    await mPage.keyboard.press("Escape");
    await drawer.waitFor({ state: "hidden", timeout: 5000 });
    record(
      "Mobile drawer closes on Escape key",
      !(await drawer.isVisible())
    );

    // -------------------------------------------------------------
    // 3. SMALL MOBILE (375x812): Forms & Edit Pages Responsiveness
    // -------------------------------------------------------------
    await mPage.setViewportSize({ width: 375, height: 812 });

    await mPage.goto(`${BASE_URL}/admin/plants/new`, { waitUntil: "domcontentloaded" });
    await mPage.waitForSelector('h1:has-text("Add New Plant Specimen")', { timeout: 15000 });
    const newPageOverflow = await mPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    record(
      "Mobile (375px) /admin/plants/new: zero horizontal overflow",
      !newPageOverflow
    );
    await mPage.screenshot({
      path: path.join(ARTIFACT_DIR, "mobile-375-new-plant.png"),
      fullPage: true,
    });

    await mPage.goto(`${BASE_URL}/admin/plants/1`, { waitUntil: "domcontentloaded" });
    await mPage.waitForSelector('h1:has-text("Edit Specimen")', { timeout: 15000 });
    const editPageOverflow = await mPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    record(
      "Mobile (375px) /admin/plants/1: zero horizontal overflow",
      !editPageOverflow
    );

    await mobileCtx.close();
    await desktopCtx.close();

    const passed = results.filter((r) => r.passed).length;
    const failed = results.filter((r) => !r.passed).length;
    console.log(`\nSummary: ${passed}/${results.length} passed, ${failed} failed`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
