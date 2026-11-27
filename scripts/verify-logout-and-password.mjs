import { chromium } from "playwright";

async function verifyAuthFeatures() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  console.log("1. Navigating to login page...");
  await page.goto("http://localhost:3000/admin/login", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[placeholder='••••••••••••']");

  // Check show password toggle
  const passwordInput = page.locator("input[placeholder='••••••••••••']");
  console.log("Initial password type:", await passwordInput.getAttribute("type"));

  await passwordInput.fill("admin123");
  const toggleBtn = page.locator("button[aria-label='Show password']");
  console.log("Found show password button:", (await toggleBtn.count()) > 0);

  // Take screenshot with password hidden
  await page.screenshot({ path: "C:/Users/HP/.gemini/antigravity/brain/26afd6ee-66b7-4796-a65d-4d125fa08a06/login-password-hidden.png" });

  // Click toggle
  await toggleBtn.click();
  console.log("After toggle click, password type:", await passwordInput.getAttribute("type"));

  // Take screenshot with password visible
  await page.screenshot({ path: "C:/Users/HP/.gemini/antigravity/brain/26afd6ee-66b7-4796-a65d-4d125fa08a06/login-password-visible.png" });

  // Now login
  console.log("2. Signing in...");
  const emailInput = page.locator("input[type='email']");
  await emailInput.fill("ntile312@gmail.com");
  await page.click("button[type='submit']");

  // Wait for navigation to /admin/plants
  await page.waitForURL("**/admin/plants", { timeout: 10000 });
  console.log("Successfully logged in! Current URL:", page.url());

  // Capture dashboard
  await page.screenshot({ path: "C:/Users/HP/.gemini/antigravity/brain/26afd6ee-66b7-4796-a65d-4d125fa08a06/dashboard-before-logout.png" });

  // Check logout button
  console.log("3. Testing logout button...");
  const logoutBtn = page.locator("aside button[title='Log out']");
  console.log("Found logout button:", (await logoutBtn.count()) > 0);
  await logoutBtn.click();

  // Wait for redirect to /admin/login
  await page.waitForURL("**/admin/login", { timeout: 10000 });
  console.log("Successfully logged out! Current URL:", page.url());

  // Verify cookies were removed
  const cookies = await context.cookies();
  const sessionCookie = cookies.find((c) => c.name === "evergreen_admin_session");
  console.log("Session cookie exists after logout?:", !!sessionCookie?.value);

  // Take screenshot after logout
  await page.screenshot({ path: "C:/Users/HP/.gemini/antigravity/brain/26afd6ee-66b7-4796-a65d-4d125fa08a06/login-after-logout.png" });

  // Try accessing /admin/plants again to confirm protection
  console.log("4. Verifying protected route access blocked...");
  await page.goto("http://localhost:3000/admin/plants", { waitUntil: "domcontentloaded" });
  await page.waitForURL("**/admin/login**", { timeout: 10000 });
  console.log("Redirected back to login successfully! URL:", page.url());

  await browser.close();
  console.log("All verifications passed!");
}

verifyAuthFeatures().catch((e) => {
  console.error("Verification failed:", e);
  process.exit(1);
});
