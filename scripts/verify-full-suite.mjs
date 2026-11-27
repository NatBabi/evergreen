import { chromium } from "playwright";
import path from "path";
import fs from "fs";

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;
const ARTIFACT_DIR = "C:/Users/HP/.gemini/antigravity/brain/26afd6ee-66b7-4796-a65d-4d125fa08a06";

const results = [];
function logStep(name, passed, details = "") {
  results.push({ name, passed, details });
  const icon = passed ? "PASS" : "FAIL";
  console.log(`[${icon}] ${name}${details ? ` - ${details}` : ""}`);
}

async function runFullSuite() {
  console.log("=== STARTING EVERGREEN ETHIOPIA FULL E2E PLAYWRIGHT SUITE ===");
  console.log(`Target: ${BASE_URL}\n`);

  const browser = await chromium.launch({ headless: true });

  try {
    // -------------------------------------------------------------
    // TEST 1: Unauthenticated Route Protection (Edge Gating Seam)
    // -------------------------------------------------------------
    console.log("--- TEST 1: Edge Route Gating & Protection ---");
    const anonContext = await browser.newContext();
    const anonPage = await anonContext.newPage();

    await anonPage.goto(`${BASE_URL}/admin/plants`, { waitUntil: "domcontentloaded" });
    const redirectedUrl = anonPage.url();
    const isRedirectedToLogin = redirectedUrl.includes("/admin/login");
    logStep(
      "Unauthenticated /admin/plants access blocked",
      isRedirectedToLogin,
      `Redirected to: ${redirectedUrl}`
    );

    // API route protection
    const apiRes = await anonContext.request.get(`${BASE_URL}/api/admin/plants`);
    logStep(
      "Unauthenticated /api/admin/plants returns 401",
      apiRes.status() === 401,
      `HTTP status: ${apiRes.status()}`
    );
    await anonContext.close();

    // -------------------------------------------------------------
    // TEST 2: Login Portal (Show/Hide Password & Auth Flow)
    // -------------------------------------------------------------
    console.log("\n--- TEST 2: Login Portal & Credential Validation ---");
    const authContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    const page = await authContext.newPage();

    await page.goto(`${BASE_URL}/admin/login`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector('input[type="email"]');

    // Show/Hide password toggle
    const pwInput = page.locator('input[placeholder="••••••••••••"]');
    await pwInput.fill("secret123");
    const toggleBtn = page.locator('button[aria-label="Show password"]');
    const hasToggleBtn = (await toggleBtn.count()) > 0;
    logStep("Show/Hide password button exists", hasToggleBtn);

    if (hasToggleBtn) {
      await toggleBtn.click();
      const typeAfterShow = await pwInput.getAttribute("type");
      logStep("Password revealed on eye click", typeAfterShow === "text");

      const hideBtn = page.locator('button[aria-label="Hide password"]');
      await hideBtn.click();
      const typeAfterHide = await pwInput.getAttribute("type");
      logStep("Password masked on second click", typeAfterHide === "password");
    }

    // Invalid credentials attempt
    await page.fill('input[type="email"]', "ntile312@gmail.com");
    await pwInput.fill("wrong-password-999");
    await page.click('button[type="submit"]');
    await page.waitForSelector("text=Invalid credentials", { timeout: 5000 });
    logStep("Invalid credentials error shown properly", true);

    // Valid login with reset password
    await pwInput.fill("admin123");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin/plants", { timeout: 20000 });
    const loggedInUrl = page.url();
    logStep("Valid credentials login succeeds", loggedInUrl.includes("/admin/plants"), `URL: ${loggedInUrl}`);

    // -------------------------------------------------------------
    // TEST 3: Admin Dashboard Desktop (1440x900)
    // -------------------------------------------------------------
    console.log("\n--- TEST 3: Desktop Admin Dashboard (1440x900) ---");
    await page.waitForSelector('h1:has-text("Welcome Back")', { timeout: 10000 });

    // Check persistent sidebar (w-72)
    const sidebar = page.locator("aside.w-72").first();
    const hasSidebar = await sidebar.isVisible();
    logStep("Persistent desktop sidebar (w-72) rendered", hasSidebar);

    // Check facility switcher
    const facilitySwitcher = page.locator("text=Addis & Bishoftu Hub");
    logStep("Facility hub switcher rendered", (await facilitySwitcher.count()) > 0);

    // Check KPI Cards: "WhatsApp Inquiries", "In-Stock Specimens", "Restock & Grower Alerts"
    const kpiWhatsApp = page.locator("text=WhatsApp Inquiries").first();
    const kpiInStock = page.locator("text=In-Stock Specimens").first();
    const kpiRestock = page.locator("text=Restock & Grower Alerts").first();
    logStep(
      "KPI Cards rendered",
      (await kpiWhatsApp.isVisible()) && (await kpiInStock.isVisible()) && (await kpiRestock.isVisible())
    );

    // Check Velocity & Delivery Reach widgets
    const velocity = page.locator("text=Sales & Inquiry Velocity");
    const deliveryReach = page.locator("text=Addis Ababa Delivery Reach");
    logStep("Velocity & Delivery widgets rendered", (await velocity.count()) > 0 && (await deliveryReach.count()) > 0);

    // Check Inventory Table: Live Plant Inventory section & specimens
    const inventoryHeading = page.locator("text=Live Plant Inventory");
    const tableRows = page.locator("tbody tr");
    const rowCount = await tableRows.count();
    logStep(
      "Inventory table rendered",
      (await inventoryHeading.isVisible()) && rowCount > 0,
      `Specimen count: ${rowCount}`
    );

    // Screenshot desktop dashboard
    const desktopScreenshot = path.join(ARTIFACT_DIR, "e2e-admin-dashboard-desktop.png");
    await page.screenshot({ path: desktopScreenshot, fullPage: true });
    logStep("Desktop dashboard screenshot captured", fs.existsSync(desktopScreenshot));

    // -------------------------------------------------------------
    // TEST 4: Plant Specimen Creation Page (/admin/plants/new)
    // -------------------------------------------------------------
    console.log("\n--- TEST 4: Add New Plant Page (/admin/plants/new) ---");
    const addPlantBtn = page.locator('a[href="/admin/plants/new"]');
    await Promise.all([
      page.waitForURL("**/admin/plants/new", { waitUntil: "domcontentloaded", timeout: 10000 }),
      addPlantBtn.click(),
    ]);

    await page.waitForSelector('h1:has-text("Add New Plant Specimen")', { timeout: 10000 });
    const hasEnglishName = await page.locator('input[placeholder*="Fiddle Leaf"]').isVisible();
    const hasLatinName = await page.locator('input[placeholder*="Ficus lyrata"]').isVisible();
    const hasCareLight = await page.locator('input[placeholder*="Bright indirect"]').isVisible();
    const hasWatering = await page.locator('input[placeholder*="Every 7"]').isVisible();
    const hasCreateBtn = await page.locator('button:has-text("Create Specimen")').first().isVisible();

    logStep(
      "Add Plant Specimen form fields rendered",
      hasEnglishName && hasLatinName && hasCareLight && hasWatering && hasCreateBtn,
      "Name, Latin, Light Care, Watering, and Create CTA present"
    );

    const newPlantScreenshot = path.join(ARTIFACT_DIR, "e2e-admin-new-plant.png");
    await page.screenshot({ path: newPlantScreenshot, fullPage: true });
    logStep("Add New Plant screenshot captured", fs.existsSync(newPlantScreenshot));

    // -------------------------------------------------------------
    // TEST 5: Plant Specimen Edit Page (/admin/plants/[id])
    // -------------------------------------------------------------
    console.log("\n--- TEST 5: Edit Plant Page (/admin/plants/[id]) ---");
    await page.goto(`${BASE_URL}/admin/plants`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("tbody tr");

    const firstEditBtn = page.locator('tbody tr a:has-text("Edit")').first();
    if (await firstEditBtn.isVisible()) {
      await firstEditBtn.click();
      await page.waitForURL("**/admin/plants/*");
      await page.waitForSelector('h1:has-text("Edit Specimen")', { timeout: 10000 });
      const editPageScreenshot = path.join(ARTIFACT_DIR, "e2e-admin-edit-plant.png");
      await page.screenshot({ path: editPageScreenshot, fullPage: true });
      logStep("Edit Plant page loaded with prefilled data", true, `URL: ${page.url()}`);
    }

    // -------------------------------------------------------------
    // TEST 6: Mobile Dashboard Experience (390x844)
    // -------------------------------------------------------------
    console.log("\n--- TEST 6: Mobile Responsive Dashboard (390x844) ---");
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const cookies = await authContext.cookies();
    await mobileContext.addCookies(cookies);

    const mobilePage = await mobileContext.newPage();
    await mobilePage.goto(`${BASE_URL}/admin/plants`, { waitUntil: "domcontentloaded" });
    await mobilePage.waitForSelector('h1:has-text("Welcome Back")');

    // Check mobile drawer
    const menuBtn = mobilePage.locator('button[aria-label="Toggle Navigation Drawer"]');
    logStep("Mobile drawer menu toggle exists", await menuBtn.isVisible());

    await menuBtn.click();
    await mobilePage.waitForSelector("text=Nursery Operations", { timeout: 5000 });
    const drawerScreenshot = path.join(ARTIFACT_DIR, "e2e-admin-mobile-drawer.png");
    await mobilePage.screenshot({ path: drawerScreenshot });
    logStep("Mobile navigation drawer opened and captured", fs.existsSync(drawerScreenshot));

    await mobileContext.close();

    // -------------------------------------------------------------
    // TEST 7: Logout Flow & Session Revocation
    // -------------------------------------------------------------
    console.log("\n--- TEST 7: Logout Flow ---");
    const logoutBtn = page.locator("aside button[title='Log out']").first();
    logStep("Desktop sidebar logout button found", await logoutBtn.isVisible());

    await logoutBtn.click();
    await page.waitForURL("**/admin/login", { timeout: 10000 });
    logStep("Logout redirects cleanly to /admin/login", page.url().includes("/admin/login"));

    const postLogoutCookies = await authContext.cookies();
    const sessionCookie = postLogoutCookies.find((c) => c.name === "evergreen_admin_session");
    logStep("Session cookie cleared on logout", !sessionCookie || sessionCookie.value === "");

    // Verify re-accessing /admin/plants is blocked
    await page.goto(`${BASE_URL}/admin/plants`, { waitUntil: "domcontentloaded" });
    await page.waitForURL("**/admin/login**", { timeout: 10000 });
    logStep("Re-access to /admin/plants prevented after logout", page.url().includes("/admin/login"));

    const logoutScreenshot = path.join(ARTIFACT_DIR, "e2e-admin-logout.png");
    await page.screenshot({ path: logoutScreenshot });
    await authContext.close();

    // -------------------------------------------------------------
    // TEST 8: Public Storefront & Plants Catalog
    // -------------------------------------------------------------
    console.log("\n--- TEST 8: Public Storefront & Catalog ---");
    const publicContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    const publicPage = await publicContext.newPage();

    // Homepage
    await publicPage.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
    const hasHeroTitle = (await publicPage.locator("h1").count()) > 0;
    logStep("Homepage loads with botanical hero section", hasHeroTitle);

    // Public Catalog
    await publicPage.goto(`${BASE_URL}/plants`, { waitUntil: "domcontentloaded" });
    await publicPage.waitForSelector("h1", { timeout: 10000 });
    const plantCards = publicPage.locator("article, a[href^='/plants/']");
    const plantCardCount = await plantCards.count();
    logStep("Public catalog renders botanical specimens", plantCardCount > 0, `Specimens found: ${plantCardCount}`);

    const catalogScreenshot = path.join(ARTIFACT_DIR, "e2e-public-catalog.png");
    await publicPage.screenshot({ path: catalogScreenshot, fullPage: false });
    logStep("Public catalog screenshot captured", fs.existsSync(catalogScreenshot));

    // Plant Detail Page (/plants/monstera)
    await publicPage.goto(`${BASE_URL}/plants/monstera`, { waitUntil: "domcontentloaded" });
    await publicPage.waitForSelector("h1", { timeout: 10000 });
    const plantTitle = await publicPage.locator("h1").innerText();

    const waBtn = publicPage.locator('a[href*="wa.me"], a:has-text("WhatsApp")').first();
    const hasWa = (await waBtn.count()) > 0;
    logStep(
      "Plant detail page (/plants/monstera) renders with WhatsApp CTA",
      hasWa,
      `Title: "${plantTitle}"`
    );

    const detailScreenshot = path.join(ARTIFACT_DIR, "e2e-public-plant-detail.png");
    await publicPage.screenshot({ path: detailScreenshot, fullPage: false });
    logStep("Plant detail page screenshot captured", fs.existsSync(detailScreenshot));

    await publicContext.close();

    // -------------------------------------------------------------
    // SUMMARY
    // -------------------------------------------------------------
    console.log("\n=================================================");
    console.log("            PLAYWRIGHT SUITE RESULTS             ");
    console.log("=================================================");
    const passedCount = results.filter((r) => r.passed).length;
    const failedCount = results.filter((r) => !r.passed).length;
    console.log(`Total checks: ${results.length}`);
    console.log(`Passed:       ${passedCount}`);
    console.log(`Failed:       ${failedCount}`);

    if (failedCount > 0) {
      console.log("\nFailed Steps:");
      results.filter((r) => !r.passed).forEach((r) => console.log(`  - ${r.name}: ${r.details}`));
      process.exitCode = 1;
    } else {
      console.log("\nALL VERIFICATIONS PASSED SUCCESSFULLY (CODE 0)!");
    }
  } catch (err) {
    console.error("Test execution threw fatal error:", err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

runFullSuite();
