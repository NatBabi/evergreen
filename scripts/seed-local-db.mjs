import fs from "fs";
import path from "path";
import pg from "pg";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, "..");

const envContent = fs.readFileSync(path.join(rootDir, ".env.local"), "utf-8");
let email = "ntile312@gmail.com";
let hash = "";
let dbUrl = "postgresql://postgres:postgres@172.31.169.173:5432/evergreen";

for (const line of envContent.split("\n")) {
  const trimmed = line.trim();
  if (trimmed.startsWith("INITIAL_ADMIN_EMAIL=")) {
    email = trimmed.substring("INITIAL_ADMIN_EMAIL=".length).replace(/["']/g, "").trim();
  }
  if (trimmed.startsWith("INITIAL_ADMIN_HASH=")) {
    hash = trimmed.substring("INITIAL_ADMIN_HASH=".length).replace(/["']/g, "").trim();
  }
  if (trimmed.startsWith("DATABASE_URL=")) {
    dbUrl = trimmed.substring("DATABASE_URL=".length).replace(/["']/g, "").split("?")[0].trim();
  }
}

console.log(`Target admin email: ${email}`);
console.log(`Database URL: ${dbUrl}`);

const pool = new pg.Pool({ connectionString: dbUrl });

const query = `
  INSERT INTO admin_users (email, password_hash, role, active, must_change_password)
  VALUES ($1, $2, 'owner'::"AdminRole", true, true)
  ON CONFLICT (email) DO UPDATE 
  SET password_hash = EXCLUDED.password_hash,
      must_change_password = true;
`;

try {
  await pool.query(query, [email, hash]);
  console.log("✅ Admin user successfully seeded in PostgreSQL database!");

  const res = await pool.query("SELECT id, email, role, active, must_change_password FROM admin_users;");
  console.log("Database admin users:", res.rows);

  // Seed sample categories & plants if empty
  const catCount = await pool.query("SELECT COUNT(*) FROM categories;");
  if (parseInt(catCount.rows[0].count, 10) === 0) {
    console.log("Seeding sample categories...");
    await pool.query(`
      INSERT INTO categories (id, slug, name_en, name_am, sort) VALUES
      (1, 'indoor', 'Indoor Plants', 'የቤት ውስጥ ተክሎች', 1),
      (2, 'outdoor', 'Outdoor & Garden', 'የውጪ እና የጓሮ ተክሎች', 2),
      (3, 'pots-care', 'Pots & Plant Care', 'የተክል ማስቀመጫ እና ክብካቤ', 3);
    `);
    console.log("✅ Seeded categories!");
  }

  const plantCount = await pool.query("SELECT COUNT(*) FROM plants;");
  if (parseInt(plantCount.rows[0].count, 10) === 0) {
    console.log("Seeding verified sample plants...");
    await pool.query(`
      INSERT INTO plants (id, slug, name_en, name_am, botanical_name, category_id, price_etb, stock_status, light, water, difficulty, description_en, description_am, published) VALUES
      (1, 'monstera-deliciosa', 'Monstera Deliciosa', 'ሞንስተራ ዴሊሲዮሳ', 'Monstera deliciosa', 1, 1450.00, 'in_stock', 'Bright indirect', 'Weekly', 'Easy', 'Known as the Swiss Cheese plant, vibrant tropical split leaves.', 'በቀላሉ የሚንከባከቡት ውብ የቤት ውስጥ ተክል', true),
      (2, 'snake-plant', 'Snake Plant', 'የእባብ ተክል (ሳንሴቪየሪያ)', 'Sansevieria trifasciata', 1, 950.00, 'in_stock', 'Low to bright', 'Bi-weekly', 'Very Easy', 'Indestructible architectural plant that purifies indoor air.', 'አየር የሚያጣራ እና ጥቂት ውሃ የሚፈልግ ጠንካራ ተክል', true),
      (3, 'fiddle-leaf-fig', 'Fiddle Leaf Fig', 'የበለስ ዛፍ', 'Ficus lyrata', 1, 2800.00, 'ask', 'Bright filtered', 'When top 2 inches dry', 'Moderate', 'Dramatic statement plant with large glossy violin-shaped foliage.', 'ትላልቅ እና የሚያማምሩ ቅጠሎች ያሉት ውብ ዛፍ', true);
    `);
    console.log("✅ Seeded plants!");
  }

  await pool.end();
  console.log("\n🎉 Database setup and seeding completed successfully!");
} catch (err) {
  console.error("Seeding failed:", err);
  process.exit(1);
}
