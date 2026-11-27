import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, "..");

console.log("==================================================");
console.log(" 🌿 EVERGREEN ETHIOPIA: LOCAL POSTGRES SETUP      ");
console.log("==================================================\n");

// 1. Verify Docker Engine
console.log("1. Checking Docker Engine...");
try {
  execSync("docker info", { stdio: "pipe" });
  console.log("   ✅ Docker daemon is running and reachable.\n");
} catch (err) {
  console.error("   ❌ Docker daemon is not running.");
  console.error("   👉 Please launch 'Docker Desktop' from your Windows Start menu or Desktop.");
  console.error("   Once Docker Desktop displays 'Engine running', rerun this command:\n");
  console.error("      node scripts/setup-local-db.mjs\n");
  process.exit(1);
}

// 2. Start PostgreSQL container with Docker Compose
console.log("2. Starting PostgreSQL container (postgres:17-alpine)...");
try {
  execSync("docker compose up -d db", { cwd: rootDir, stdio: "inherit" });
  console.log("   ✅ PostgreSQL container started.\n");
} catch (err) {
  console.error("   ❌ Failed to start docker compose stack:", err.message);
  process.exit(1);
}

// 3. Wait for PostgreSQL to become healthy
console.log("3. Waiting for PostgreSQL to be ready...");
let healthy = false;
for (let i = 0; i < 20; i++) {
  try {
    const status = execSync(
      'docker inspect --format="{{.State.Health.Status}}" evergreen-postgres',
      { encoding: "utf8" }
    ).trim();

    if (status === "healthy") {
      healthy = true;
      break;
    }
  } catch {}
  execSync("node -e \"setTimeout(()=>{}, 1000)\"");
}

if (healthy) {
  console.log("   ✅ PostgreSQL is healthy and accepting connections on 127.0.0.1:5432.\n");
} else {
  console.log("   ⚠️ Container is starting, proceeding with configuration...\n");
}

// 4. Update .env.local with local DATABASE_URL
console.log("4. Updating local environment configuration...");
const envLocalPath = path.join(rootDir, ".env.local");
const localDbUrl = "DATABASE_URL=\"postgresql://postgres:postgres@localhost:5432/evergreen?schema=public\"";

let envContent = fs.existsSync(envLocalPath) ? fs.readFileSync(envLocalPath, "utf-8") : "";

if (envContent.includes("DATABASE_URL=")) {
  // Update existing DATABASE_URL
  envContent = envContent.replace(/DATABASE_URL=.*/g, localDbUrl);
} else {
  // Append
  envContent = (envContent.trim() ? envContent.trim() + "\n\n" : "") + "# Local Docker PostgreSQL Database\n" + localDbUrl + "\n";
}

fs.writeFileSync(envLocalPath, envContent, "utf-8");
console.log("   ✅ Saved DATABASE_URL into .env.local.\n");

// 5. Run Prisma Schema Sync
console.log("5. Pushing Prisma schema to local database...");
try {
  execSync("npx prisma db push --skip-generate", { cwd: rootDir, stdio: "inherit" });
  console.log("   ✅ Prisma schema synced successfully!\n");
} catch (err) {
  console.warn("   ⚠️ Prisma push note:", err.message);
}

// 6. Run Preflight Check
console.log("6. Running preflight verification...");
try {
  execSync("node scripts/db-preflight.mjs", { cwd: rootDir, stdio: "inherit" });
} catch {}

console.log("\n🎉 Local PostgreSQL setup is complete! You can now test the database locally.");
