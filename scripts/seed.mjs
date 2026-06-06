/**
 * Seed script — inserts demo categories, products, affiliate links, and policy pages.
 * Run: node scripts/seed.mjs
 */
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import { readFileSync } from "fs";

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) { console.error("DATABASE_URL not set"); process.exit(1); }

const connection = await mysql.createConnection(DATABASE_URL);
const db = drizzle(connection);

// ─── Helper ───────────────────────────────────────────────────────────────────
async function run(sql, params = []) {
  const [rows] = await connection.execute(sql, params);
  return rows;
}

async function insertOrSkip(table, checkSql, checkParams, insertSql, insertParams) {
  const [existing] = await connection.execute(checkSql, checkParams);
  if (existing.length > 0) {
    console.log(`  ↳ Skipped (already exists): ${checkParams[0]}`);
    return existing[0].id;
  }
  const [result] = await connection.execute(insertSql, insertParams);
  console.log(`  ✓ Inserted: ${checkParams[0]} (id=${result.insertId})`);
  return result.insertId;
}

// ─── Site Settings ────────────────────────────────────────────────────────────
console.log("\n📋 Site Settings");
const settings = [
  ["site_name", "Gilahri"],
  ["site_tagline", "Shop Smarter, Live Better"],
  ["support_email", "hello@gilahri.com"],
  ["announcement_text", "🎉 Free shipping on orders above ₹499! Use code WELCOME20 for 20% off your first order."],
  ["announcement_active", "true"],
  ["currency", "INR"],
  ["currency_symbol", "₹"],
];
for (const [key, value] of settings) {
  await connection.execute(
    `INSERT INTO siteSettings (\`key\`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)`,
    [key, value]
  );
  console.log(`  ✓ Setting: ${key}`);
}

// ─── Categories ───────────────────────────────────────────────────────────────
console.log("\n📁 Categories");
const categories = [
  ["electronics", "Electronics", "Gadgets, phones, laptops & accessories", "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&q=80"],
  ["fashion", "Fashion", "Clothing, footwear & accessories for all", "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=400&q=80"],
  ["home-living", "Home & Living", "Furniture, decor & kitchen essentials", "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80"],
  ["beauty", "Beauty & Personal Care", "Skincare, makeup & grooming products", "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&q=80"],
  ["sports", "Sports & Fitness", "Equipment, activewear & supplements", "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400&q=80"],
  ["books", "Books & Stationery", "Fiction, non-fiction, notebooks & pens", "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&q=80"],
];

const catIds = {};
for (const [slug, name, description, imageUrl] of categories) {
  const id = await insertOrSkip(
    "categories",
    "SELECT id FROM categories WHERE slug = ?", [slug],
    "INSERT INTO categories (slug, name, description, imageUrl, active, displayOrder) VALUES (?, ?, ?, ?, 1, 0)",
    [slug, name, description, imageUrl]
  );
  catIds[slug] = id;
}

// ─── Direct-Sale Products ─────────────────────────────────────────────────────
console.log("\n📦 Direct-Sale Products");
const directProducts = [
  {
    slug: "wireless-earbuds-pro",
    title: "Wireless Earbuds Pro X1",
    description: "Premium true wireless earbuds with active noise cancellation, 30-hour battery life, and IPX5 water resistance. Crystal-clear audio with deep bass and crisp highs.",
    mode: "direct",
    categorySlug: "electronics",
    brand: "SoundWave",
    sku: "SW-EBP-X1",
    price: "2999",
    compareAtPrice: "4999",
    stock: 50,
    isFeatured: 1,
    status: "active",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=80",
      "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600&q=80"
    ]),
    tags: JSON.stringify(["earbuds", "wireless", "noise-cancelling", "audio"]),
  },
  {
    slug: "smart-watch-series-5",
    title: "SmartWatch Series 5",
    description: "Feature-packed smartwatch with health monitoring, GPS, 7-day battery, and 50+ workout modes. Compatible with Android and iOS.",
    mode: "direct",
    categorySlug: "electronics",
    brand: "TechTime",
    sku: "TT-SW-S5",
    price: "4499",
    compareAtPrice: "7999",
    stock: 30,
    isFeatured: 1,
    status: "active",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&q=80"
    ]),
    tags: JSON.stringify(["smartwatch", "fitness", "health", "wearable"]),
  },
  {
    slug: "cotton-oversized-tshirt",
    title: "Premium Cotton Oversized T-Shirt",
    description: "Ultra-soft 100% organic cotton oversized tee. Perfect for casual wear. Available in 8 colours, true to size.",
    mode: "direct",
    categorySlug: "fashion",
    brand: "UrbanThread",
    sku: "UT-TSHIRT-OS",
    price: "699",
    compareAtPrice: "1199",
    stock: 200,
    isFeatured: 1,
    status: "active",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80",
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&q=80"
    ]),
    tags: JSON.stringify(["tshirt", "cotton", "casual", "oversized"]),
  },
  {
    slug: "yoga-mat-premium",
    title: "Premium Non-Slip Yoga Mat",
    description: "6mm thick eco-friendly TPE yoga mat with alignment lines, carrying strap, and superior grip. Perfect for yoga, pilates, and stretching.",
    mode: "direct",
    categorySlug: "sports",
    brand: "FlexFit",
    sku: "FF-YM-6MM",
    price: "1299",
    compareAtPrice: "1999",
    stock: 75,
    isFeatured: 0,
    status: "active",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&q=80",
      "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=600&q=80"
    ]),
    tags: JSON.stringify(["yoga", "fitness", "mat", "exercise"]),
  },
  {
    slug: "face-serum-vitamin-c",
    title: "Vitamin C Brightening Face Serum",
    description: "20% Vitamin C serum with hyaluronic acid and niacinamide. Reduces dark spots, brightens skin, and boosts collagen. Dermatologist tested.",
    mode: "direct",
    categorySlug: "beauty",
    brand: "GlowLab",
    sku: "GL-VCS-30ML",
    price: "899",
    compareAtPrice: "1499",
    stock: 120,
    isFeatured: 1,
    status: "active",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80",
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&q=80"
    ]),
    tags: JSON.stringify(["serum", "skincare", "vitamin-c", "brightening"]),
  },
  {
    slug: "minimalist-desk-lamp",
    title: "Minimalist LED Desk Lamp",
    description: "Sleek touch-controlled LED desk lamp with 5 brightness levels, 3 colour temperatures, USB-C charging port, and flexible gooseneck arm.",
    mode: "direct",
    categorySlug: "home-living",
    brand: "LumiDesk",
    sku: "LD-LAMP-LED",
    price: "1599",
    compareAtPrice: "2499",
    stock: 40,
    isFeatured: 0,
    status: "active",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80",
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80"
    ]),
    tags: JSON.stringify(["lamp", "desk", "led", "home-office"]),
  },
];

for (const p of directProducts) {
  const catId = catIds[p.categorySlug];
  await insertOrSkip(
    "products",
    "SELECT id FROM products WHERE slug = ?", [p.slug],
    `INSERT INTO products (slug, title, description, mode, categoryId, brand, sku, price, compareAtPrice, stock, isFeatured, status, images, tags)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [p.slug, p.title, p.description, p.mode, catId, p.brand, p.sku, p.price, p.compareAtPrice, p.stock, p.isFeatured, p.status, p.images, p.tags]
  );
}

// ─── Affiliate Products ───────────────────────────────────────────────────────
console.log("\n🔗 Affiliate Products");
const affiliateProducts = [
  {
    slug: "iphone-15-pro",
    title: "Apple iPhone 15 Pro (128GB)",
    description: "Apple iPhone 15 Pro with A17 Pro chip, titanium design, 48MP camera system, and USB-C. Available via our trusted affiliate partner.",
    mode: "affiliate",
    categorySlug: "electronics",
    brand: "Apple",
    price: "134900",
    compareAtPrice: "139900",
    affiliateUrl: "https://www.amazon.in/dp/B0CHX2FMGQ",
    isFeatured: 1,
    status: "active",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&q=80",
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80"
    ]),
    tags: JSON.stringify(["iphone", "apple", "smartphone", "5g"]),
  },
  {
    slug: "samsung-galaxy-buds",
    title: "Samsung Galaxy Buds2 Pro",
    description: "Samsung Galaxy Buds2 Pro with intelligent ANC, 360 audio, and 8-hour battery. Seamless Galaxy ecosystem integration.",
    mode: "affiliate",
    categorySlug: "electronics",
    brand: "Samsung",
    price: "11999",
    compareAtPrice: "17999",
    affiliateUrl: "https://www.amazon.in/dp/B0B5GFVHXK",
    isFeatured: 0,
    status: "active",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600&q=80"
    ]),
    tags: JSON.stringify(["samsung", "earbuds", "galaxy", "anc"]),
  },
  {
    slug: "nike-air-max-270",
    title: "Nike Air Max 270",
    description: "Nike's tallest Air unit yet delivers an extremely cushioned ride. Lightweight mesh upper for breathability and style.",
    mode: "affiliate",
    categorySlug: "fashion",
    brand: "Nike",
    price: "8995",
    compareAtPrice: "12995",
    affiliateUrl: "https://www.amazon.in/dp/B07BKZQJQV",
    isFeatured: 1,
    status: "active",
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&q=80"
    ]),
    tags: JSON.stringify(["nike", "shoes", "sneakers", "air-max"]),
  },
];

for (const p of affiliateProducts) {
  const catId = catIds[p.categorySlug];
  await insertOrSkip(
    "products",
    "SELECT id FROM products WHERE slug = ?", [p.slug],
    `INSERT INTO products (slug, title, description, mode, categoryId, brand, price, compareAtPrice, affiliateUrl, isFeatured, status, images, tags)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [p.slug, p.title, p.description, p.mode, catId, p.brand, p.price, p.compareAtPrice, p.affiliateUrl, p.isFeatured, p.status, p.images, p.tags]
  );
}

// ─── Affiliate Redirect Links ─────────────────────────────────────────────────
console.log("\n↪️  Affiliate Redirect Links (/go/:slug)");
const affiliateLinks = [
  {
    slug: "iphone-15-pro",
    targetUrl: "https://www.amazon.in/dp/B0CHX2FMGQ?tag=gilahri-21",
    title: "Apple iPhone 15 Pro",
    campaign: "electronics-2026",
    platform: "amazon",
    active: 1,
  },
  {
    slug: "samsung-buds2-pro",
    targetUrl: "https://www.amazon.in/dp/B0B5GFVHXK?tag=gilahri-21",
    title: "Samsung Galaxy Buds2 Pro",
    campaign: "electronics-2026",
    platform: "amazon",
    active: 1,
  },
  {
    slug: "nike-air-max",
    targetUrl: "https://www.amazon.in/dp/B07BKZQJQV?tag=gilahri-21",
    title: "Nike Air Max 270",
    campaign: "fashion-2026",
    platform: "amazon",
    active: 1,
  },
  {
    slug: "yoga-mat-flipkart",
    targetUrl: "https://www.flipkart.com/search?q=yoga+mat",
    title: "Yoga Mat on Flipkart",
    campaign: "sports-2026",
    platform: "flipkart",
    active: 1,
  },
  {
    slug: "vitamin-c-serum",
    targetUrl: "https://www.nykaa.com/search/result/?q=vitamin+c+serum",
    title: "Vitamin C Serum on Nykaa",
    campaign: "beauty-2026",
    platform: "nykaa",
    active: 1,
  },
  {
    slug: "deal-of-the-day",
    targetUrl: "https://www.amazon.in/deals",
    title: "Amazon Deal of the Day",
    campaign: "deals",
    platform: "amazon",
    active: 1,
  },
];

for (const link of affiliateLinks) {
  await insertOrSkip(
    "affiliateLinks",
    "SELECT id FROM affiliateLinks WHERE slug = ?", [link.slug],
    `INSERT INTO affiliateLinks (slug, targetUrl, title, campaign, platform, active, clickCount)
     VALUES (?, ?, ?, ?, ?, ?, 0)`,
    [link.slug, link.targetUrl, link.title, link.campaign, link.platform, link.active]
  );
}

// ─── Policy Pages ─────────────────────────────────────────────────────────────
console.log("\n📄 Policy Pages");
const policyPages = [
  { slug: "privacy-policy", title: "Privacy Policy", type: "policy" },
  { slug: "terms", title: "Terms of Service", type: "policy" },
  { slug: "shipping-policy", title: "Shipping Policy", type: "policy" },
  { slug: "return-policy", title: "Return & Refund Policy", type: "policy" },
  { slug: "faq", title: "Frequently Asked Questions", type: "support" },
  { slug: "about", title: "About Us", type: "landing" },
  { slug: "contact", title: "Contact Us", type: "support" },
  { slug: "deals", title: "Deals & Offers", type: "affiliate_collection" },
];

for (const page of policyPages) {
  await insertOrSkip(
    "pages",
    "SELECT id FROM pages WHERE slug = ?", [page.slug],
    `INSERT INTO pages (slug, title, type, visibility) VALUES (?, ?, ?, 'public')`,
    [page.slug, page.title, page.type]
  );
}

// ─── Welcome Coupon ───────────────────────────────────────────────────────────
console.log("\n🎟️  Welcome Coupon");
await insertOrSkip(
  "coupons",
  "SELECT id FROM coupons WHERE code = ?", ["WELCOME20"],
  `INSERT INTO coupons (code, discountType, discountValue, maxDiscountAmount, minOrderAmount, usageLimitGlobal, usageLimitPerUser, active)
   VALUES (?, 'percentage', 20, 500, 299, 1000, 1, 1)`,
  ["WELCOME20"]
);

await connection.end();
console.log("\n✅ Seed complete!\n");
