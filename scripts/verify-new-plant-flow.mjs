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

async function run() {
  const browser = await chromium.launch({ headless: true });
  let uploadedFilePathToCleanup = null;

  try {
    // -------------------------------------------------------------
    // 1. DESKTOP: Click "+ Add New Plant" & Full Form Verification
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

    await page.waitForLoadState("load");
    const addNewBtnCount = await page.locator('a[href="/admin/plants/new"]').count();
    console.log("  -> Add New Plant link count after load:", addNewBtnCount);
    const addNewBtn = page.locator('a[href="/admin/plants/new"]').first();
    record("Dashboard '+ Add New Plant' CTA visible", await addNewBtn.isVisible());

    await addNewBtn.click();
    await page.waitForURL("**/admin/plants/new", { timeout: 15000 });
    await page.waitForSelector('h1:has-text("Add New Plant Specimen")', { timeout: 15000 });

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    record("Desktop /admin/plants/new zero horizontal overflow", !desktopOverflow);

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, "desktop-new-plant-form.png"),
      fullPage: true,
    });

    // Test Amharic tab switch + validation recovery back to English field
    const amTab = page.getByRole("tab", { name: /Amharic/i });
    await amTab.click();
    await page.fill("#plant-name-am", "ፊድል ሊፍ");
    await page.fill("#plant-description-am", "ለቤት ውስጥ ውበት ተስማሚ የሆነ ተክል።");

    // Click submit while on Amharic tab with English Common Name empty
    await page.locator('main form button[type="submit"]').click();
    const enInput = page.locator("#plant-name-en");
    await enInput.waitFor({ state: "visible", timeout: 5000 });
    const inlineErrorVisible = await page.locator("#plant-name-en-error").isVisible();
    const ariaInvalid = await enInput.getAttribute("aria-invalid");
    record(
      "Validation auto-switches to English tab and shows inline field error",
      inlineErrorVisible && ariaInvalid === "true"
    );

    // Fill English details & verify inline error clears
    await enInput.fill("Bishoftu Fiddle Fig");
    const errorCleared = !(await page.locator("#plant-name-en-error").isVisible());
    record("Inline error clears when Common Name filled", errorCleared);

    await page.fill("#plant-botanical-name", "Ficus lyrata");
    await page.fill("#plant-description-en", "Highland acclimatized specimen for bright indoor spaces.");
    await page.fill("#plant-price-etb", "1200");
    await page.selectOption("#plant-category", "Indoor Plants");
    await page.selectOption("#plant-stock-status", "in_stock");

    // Test Variant Add & Remove
    const initialVariants = await page.locator('input[id^="variant-"][id$="-name"]').count();
    await page.click('button:has-text("Add size variant")');
    const afterAddVariants = await page.locator('input[id^="variant-"][id$="-name"]').count();
    await page.locator('button[aria-label^="Remove variant"]').last().click();
    const afterRemoveVariants = await page.locator('input[id^="variant-"][id$="-name"]').count();
    record(
      "Variant add & remove buttons work cleanly",
      initialVariants === 2 && afterAddVariants === 3 && afterRemoveVariants === 2,
      `initial=${initialVariants}, afterAdd=${afterAddVariants}, afterRemove=${afterRemoveVariants}`
    );

    // Test Photo Upload with real 1x1 PNG buffer
    const pngBase64 =
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    const uploadPromise = page.waitForResponse(
      (res) => res.url().includes("/api/admin/upload") && res.request().method() === "POST"
    );
    await page.setInputFiles("#specimen-upload-input", {
      name: "test-plant.png",
      mimeType: "image/png",
      buffer: Buffer.from(pngBase64, "base64"),
    });
    const uploadRes = await uploadPromise;
    const uploadJson = await uploadRes.json();
    if (uploadJson?.url?.startsWith("/uploads/")) {
      uploadedFilePathToCleanup = path.join(process.cwd(), "public", uploadJson.url);
    }
    await page.waitForSelector('span:has-text("1 photo selected")', { timeout: 5000 });
    record("Photo upload endpoint succeeds and shows Primary preview", uploadRes.ok() && uploadJson.success === true);

    // Test full creation POST submission
    const createPromise = page.waitForResponse(
      (res) => res.url().includes("/api/admin/plants") && res.request().method() === "POST"
    );
    await page.locator('main form button[type="submit"]').click();
    const createRes = await createPromise;
    const createJson = await createRes.json();
    await page.waitForSelector('text=registered successfully in Bishoftu nursery!', { timeout: 5000 });
    await page.waitForURL("**/admin/plants", { timeout: 10000 });
    record(
      "Submitting form creates plant via POST /api/admin/plants and redirects",
      createRes.ok() && createJson.success === true && createJson.plant?.nameEn === "Bishoftu Fiddle Fig"
    );

    // -------------------------------------------------------------
    // 2. MOBILE (375x812): "+ Add New Plant" Navigation & Form Check
    // -------------------------------------------------------------
    const mobileCtx = await browser.newContext({
      viewport: { width: 375, height: 812 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    await mobileCtx.addCookies(await desktopCtx.cookies());
    const mPage = await mobileCtx.newPage();

    await mPage.goto(`${BASE_URL}/admin/plants`, { waitUntil: "domcontentloaded" });
    await mPage.waitForSelector('a[href="/admin/plants/new"]', { timeout: 15000 });
    await mPage.locator('a[href="/admin/plants/new"]').click();
    await mPage.waitForURL("**/admin/plants/new", { timeout: 15000 });
    await mPage.waitForSelector('h1:has-text("Add New Plant Specimen")', { timeout: 15000 });

    const mobileChecks = await mPage.evaluate(() => {
      const overflow = document.documentElement.scrollWidth > window.innerWidth;
      const topCreateVisible = Array.from(document.querySelectorAll("button"))
        .filter((b) => b.textContent?.includes("Create Specimen"))
        .filter((b) => b.offsetParent !== null).length;
      const tierLabel = Array.from(document.querySelectorAll("label")).find((l) =>
        l.textContent?.includes("Tier Name")
      );
      return {
        overflow,
        visibleCreateButtons: topCreateVisible,
        tierLabelVisible: !!tierLabel && tierLabel.offsetParent !== null,
      };
    });

    record("Mobile (375px) /admin/plants/new zero overflow", !mobileChecks.overflow);
    record(
      "Mobile (375px) shows single bottom Create Specimen CTA & visible variant labels",
      mobileChecks.visibleCreateButtons === 1 && mobileChecks.tierLabelVisible,
      `visibleCreateButtons=${mobileChecks.visibleCreateButtons}, tierLabelVisible=${mobileChecks.tierLabelVisible}`
    );

    await mPage.screenshot({
      path: path.join(ARTIFACT_DIR, "mobile-375-new-plant-updated.png"),
      fullPage: true,
    });

    await mobileCtx.close();
    await desktopCtx.close();

    const passed = results.filter((r) => r.passed).length;
    const failed = results.filter((r) => !r.passed).length;
    console.log(`\nSummary: ${passed}/${results.length} passed, ${failed} failed`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    if (uploadedFilePathToCleanup && fs.existsSync(uploadedFilePathToCleanup)) {
      fs.unlinkSync(uploadedFilePathToCleanup);
    }
    await browser.close();
  }
}

run().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
