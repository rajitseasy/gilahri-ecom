import { and, desc, eq, gte, inArray, like, lte, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  addresses,
  affiliateClicks,
  affiliateLinks,
  auditLogs,
  cartItems,
  carts,
  categories,
  contactMessages,
  couponRedemptions,
  coupons,
  navLinks,
  orderItems,
  orders,
  pageViews,
  pages,
  payments,
  productVariants,
  products,
  sections,
  siteSettings,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ────────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod", "phone"] as const;
    for (const field of textFields) {
      const value = user[field];
      if (value === undefined) continue;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    }
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = "admin"; updateSet.role = "admin"; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) { console.error("[Database] Failed to upsert user:", error); throw error; }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function listUsers(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt)).limit(limit).offset(offset);
}

// ─── Site Settings ────────────────────────────────────────────────────────────
export async function getSiteSettings() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(siteSettings);
}

export async function getSiteSetting(key: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(siteSettings).where(eq(siteSettings.key, key)).limit(1);
  return result[0] ?? null;
}

export async function upsertSiteSetting(key: string, value: string, updatedBy?: number) {
  const db = await getDb();
  if (!db) return;
  await db.insert(siteSettings).values({ key, value, updatedBy }).onDuplicateKeyUpdate({ set: { value, updatedBy } });
}

// ─── Audit Logs ───────────────────────────────────────────────────────────────
export async function createAuditLog(data: {
  actorId?: number; actorName?: string; action: string;
  entityType: string; entityId?: string; before?: unknown; after?: unknown; ip?: string;
}) {
  const db = await getDb();
  if (!db) return;
  await db.insert(auditLogs).values(data);
}

export async function listAuditLogs(limit = 50, offset = 0, entityType?: string) {
  const db = await getDb();
  if (!db) return [];
  const where = entityType ? eq(auditLogs.entityType, entityType) : undefined;
  return db.select().from(auditLogs)
    .where(where)
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit).offset(offset);
}

// ─── Categories ───────────────────────────────────────────────────────────────
export async function listCategories(activeOnly = true) {
  const db = await getDb();
  if (!db) return [];
  const where = activeOnly ? eq(categories.active, true) : undefined;
  return db.select().from(categories).where(where).orderBy(categories.displayOrder);
}

export async function getCategoryBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return result[0] ?? null;
}

export async function createCategory(data: typeof categories.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(categories).values(data);
  return result;
}

export async function updateCategory(id: number, data: Partial<typeof categories.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(categories).set(data).where(eq(categories.id, id));
}

export async function deleteCategory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(categories).where(eq(categories.id, id));
}

// ─── Products ─────────────────────────────────────────────────────────────────
export async function listProducts(opts: {
  categoryId?: number; status?: string; mode?: string; featured?: boolean;
  search?: string; limit?: number; offset?: number;
} = {}) {
  const db = await getDb();
  if (!db) return [];
  const { categoryId, status, mode, featured, search, limit = 20, offset = 0 } = opts;
  const conditions = [];
  if (categoryId) conditions.push(eq(products.categoryId, categoryId));
  if (status) conditions.push(eq(products.status, status as any));
  if (mode) conditions.push(eq(products.mode, mode as any));
  if (featured !== undefined) conditions.push(eq(products.isFeatured, featured));
  if (search) conditions.push(or(like(products.title, `%${search}%`), like(products.slug, `%${search}%`)));
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  return db.select().from(products).where(where).orderBy(products.displayOrder, desc(products.createdAt)).limit(limit).offset(offset);
}

export async function getProductBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return result[0] ?? null;
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result[0] ?? null;
}

export async function createProduct(data: typeof products.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(products).values(data);
  return result;
}

export async function updateProduct(id: number, data: Partial<typeof products.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(products).set(data).where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(products).where(eq(products.id, id));
}

export async function listProductVariants(productId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(productVariants).where(and(eq(productVariants.productId, productId), eq(productVariants.active, true)));
}

// ─── Pages ────────────────────────────────────────────────────────────────────
export async function listPages(opts: { visibility?: string; type?: string; limit?: number; offset?: number } = {}) {
  const db = await getDb();
  if (!db) return [];
  const { visibility, type, limit = 50, offset = 0 } = opts;
  const conditions = [];
  if (visibility) conditions.push(eq(pages.visibility, visibility as any));
  if (type) conditions.push(eq(pages.type, type as any));
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  return db.select().from(pages).where(where).orderBy(desc(pages.updatedAt)).limit(limit).offset(offset);
}

export async function getPageBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(pages).where(eq(pages.slug, slug)).limit(1);
  return result[0] ?? null;
}

export async function getPageById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(pages).where(eq(pages.id, id)).limit(1);
  return result[0] ?? null;
}

export async function createPage(data: typeof pages.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(pages).values(data);
  return result;
}

export async function updatePage(id: number, data: Partial<typeof pages.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(pages).set(data).where(eq(pages.id, id));
}

export async function deletePage(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(sections).where(eq(sections.pageId, id));
  await db.delete(pages).where(eq(pages.id, id));
}

// ─── Sections ─────────────────────────────────────────────────────────────────
export async function listSections(pageId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(sections).where(eq(sections.pageId, pageId)).orderBy(sections.displayOrder);
}

export async function createSection(data: typeof sections.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(sections).values(data);
  return result;
}

export async function updateSection(id: number, data: Partial<typeof sections.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(sections).set(data).where(eq(sections.id, id));
}

export async function deleteSection(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(sections).where(eq(sections.id, id));
}

// ─── Nav Links ────────────────────────────────────────────────────────────────
export async function listNavLinks(placement?: "header" | "footer" | "mobile") {
  const db = await getDb();
  if (!db) return [];
  const where = placement ? and(eq(navLinks.placement, placement), eq(navLinks.active, true)) : eq(navLinks.active, true);
  return db.select().from(navLinks).where(where).orderBy(navLinks.displayOrder);
}

export async function upsertNavLink(data: typeof navLinks.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  if (data.id) {
    await db.update(navLinks).set(data).where(eq(navLinks.id, data.id));
  } else {
    await db.insert(navLinks).values(data);
  }
}

export async function deleteNavLink(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(navLinks).where(eq(navLinks.id, id));
}

// ─── Affiliate Links ──────────────────────────────────────────────────────────
export async function listAffiliateLinks(opts: { active?: boolean; limit?: number; offset?: number } = {}) {
  const db = await getDb();
  if (!db) return [];
  const { active, limit = 50, offset = 0 } = opts;
  const where = active !== undefined ? eq(affiliateLinks.active, active) : undefined;
  return db.select().from(affiliateLinks).where(where).orderBy(desc(affiliateLinks.createdAt)).limit(limit).offset(offset);
}

export async function getAffiliateLinkBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(affiliateLinks).where(eq(affiliateLinks.slug, slug)).limit(1);
  return result[0] ?? null;
}

export async function createAffiliateLink(data: typeof affiliateLinks.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(affiliateLinks).values(data);
  return result;
}

export async function updateAffiliateLink(id: number, data: Partial<typeof affiliateLinks.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(affiliateLinks).set(data).where(eq(affiliateLinks.id, id));
}

export async function deleteAffiliateLink(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(affiliateLinks).where(eq(affiliateLinks.id, id));
}

export async function recordAffiliateClick(data: typeof affiliateClicks.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(affiliateClicks).values(data);
  await db.update(affiliateLinks).set({ clickCount: sql`${affiliateLinks.clickCount} + 1` }).where(eq(affiliateLinks.id, data.linkId));
}

export async function getAffiliateLinkStats(linkId: number) {
  const db = await getDb();
  if (!db) return { total: 0, byCampaign: [] };
  const total = await db.select({ count: sql<number>`COUNT(*)` }).from(affiliateClicks).where(eq(affiliateClicks.linkId, linkId));
  const byCampaign = await db.select({ campaign: affiliateClicks.campaign, count: sql<number>`COUNT(*)` })
    .from(affiliateClicks).where(eq(affiliateClicks.linkId, linkId))
    .groupBy(affiliateClicks.campaign);
  return { total: total[0]?.count ?? 0, byCampaign };
}

// ─── Carts ────────────────────────────────────────────────────────────────────
export async function getOrCreateCart(opts: { userId?: number; sessionId?: string }) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const { userId, sessionId } = opts;
  const where = userId ? eq(carts.userId, userId) : sessionId ? eq(carts.sessionId, sessionId) : undefined;
  if (!where) throw new Error("userId or sessionId required");
  const existing = await db.select().from(carts).where(and(where, eq(carts.status, "active"))).limit(1);
  if (existing[0]) return existing[0];
  const result = await db.insert(carts).values({ userId, sessionId, status: "active" });
  const newCart = await db.select().from(carts).where(eq(carts.id, (result as any).insertId)).limit(1);
  return newCart[0];
}

export async function getCartWithItems(cartId: number) {
  const db = await getDb();
  if (!db) return null;
  const cart = await db.select().from(carts).where(eq(carts.id, cartId)).limit(1);
  if (!cart[0]) return null;
  const items = await db.select().from(cartItems).where(eq(cartItems.cartId, cartId));
  return { ...cart[0], items };
}

export async function addCartItem(data: typeof cartItems.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  // Check if same product+variant already in cart
  const existing = await db.select().from(cartItems).where(
    and(eq(cartItems.cartId, data.cartId), eq(cartItems.productId, data.productId),
      data.variantId ? eq(cartItems.variantId, data.variantId) : sql`${cartItems.variantId} IS NULL`)
  ).limit(1);
  if (existing[0]) {
    await db.update(cartItems).set({ quantity: sql`${cartItems.quantity} + ${data.quantity}` }).where(eq(cartItems.id, existing[0].id));
  } else {
    await db.insert(cartItems).values(data);
  }
}

export async function updateCartItem(id: number, quantity: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  if (quantity <= 0) {
    await db.delete(cartItems).where(eq(cartItems.id, id));
  } else {
    await db.update(cartItems).set({ quantity }).where(eq(cartItems.id, id));
  }
}

export async function clearCart(cartId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
  await db.update(carts).set({ couponCode: null, couponDiscount: "0" }).where(eq(carts.id, cartId));
}

// ─── Coupons ──────────────────────────────────────────────────────────────────
export async function getCouponByCode(code: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(coupons).where(eq(coupons.code, code.toUpperCase())).limit(1);
  return result[0] ?? null;
}

export async function listCoupons(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(coupons).orderBy(desc(coupons.createdAt)).limit(limit).offset(offset);
}

export async function createCoupon(data: typeof coupons.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.insert(coupons).values(data);
}

export async function updateCoupon(id: number, data: Partial<typeof coupons.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(coupons).set(data).where(eq(coupons.id, id));
}

export async function getUserCouponRedemptionCount(couponId: number, userId: number) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: sql<number>`COUNT(*)` }).from(couponRedemptions)
    .where(and(eq(couponRedemptions.couponId, couponId), eq(couponRedemptions.userId, userId)));
  return result[0]?.count ?? 0;
}

// ─── Orders ───────────────────────────────────────────────────────────────────
export async function createOrder(data: typeof orders.$inferInsert, items: typeof orderItems.$inferInsert[]) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(orders).values(data);
  const orderId = (result as any).insertId;
  if (items.length > 0) {
    await db.insert(orderItems).values(items.map(i => ({ ...i, orderId })));
  }
  return orderId;
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const order = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order[0]) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
  return { ...order[0], items };
}

export async function getOrderByNumber(orderNumber: string) {
  const db = await getDb();
  if (!db) return null;
  const order = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1);
  if (!order[0]) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order[0].id));
  return { ...order[0], items };
}

export async function listOrders(opts: { userId?: number; status?: string; limit?: number; offset?: number } = {}) {
  const db = await getDb();
  if (!db) return [];
  const { userId, status, limit = 20, offset = 0 } = opts;
  const conditions = [];
  if (userId) conditions.push(eq(orders.userId, userId));
  if (status) conditions.push(eq(orders.status, status as any));
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  return db.select().from(orders).where(where).orderBy(desc(orders.createdAt)).limit(limit).offset(offset);
}

export async function updateOrderStatus(id: number, status: typeof orders.$inferInsert["status"], extra?: Partial<typeof orders.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(orders).set({ status, ...extra }).where(eq(orders.id, id));
}

// ─── Payments ─────────────────────────────────────────────────────────────────
export async function createPayment(data: typeof payments.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(payments).values(data);
  return (result as any).insertId;
}

export async function updatePayment(id: number, data: Partial<typeof payments.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(payments).set(data).where(eq(payments.id, id));
}

export async function getPaymentByGatewayOrderId(gatewayOrderId: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(payments).where(eq(payments.gatewayOrderId, gatewayOrderId)).limit(1);
  return result[0] ?? null;
}

// ─── Addresses ────────────────────────────────────────────────────────────────
export async function listUserAddresses(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(addresses).where(eq(addresses.userId, userId)).orderBy(desc(addresses.isDefault));
}

export async function createAddress(data: typeof addresses.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  if (data.isDefault) {
    await db.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, data.userId));
  }
  const result = await db.insert(addresses).values(data);
  return (result as any).insertId;
}

export async function deleteAddress(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(addresses).where(and(eq(addresses.id, id), eq(addresses.userId, userId)));
}

// ─── Contact Messages ─────────────────────────────────────────────────────────
export async function createContactMessage(data: typeof contactMessages.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.insert(contactMessages).values(data);
}

export async function listContactMessages(limit = 50, offset = 0, status?: string) {
  const db = await getDb();
  if (!db) return [];
  const where = status ? eq(contactMessages.status, status as any) : undefined;
  return db.select().from(contactMessages).where(where).orderBy(desc(contactMessages.createdAt)).limit(limit).offset(offset);
}

export async function updateContactMessageStatus(id: number, status: "new" | "read" | "replied" | "closed") {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(contactMessages).set({ status }).where(eq(contactMessages.id, id));
}

// ─── Analytics ────────────────────────────────────────────────────────────────
export async function recordPageView(data: typeof pageViews.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(pageViews).values(data);
}

export async function getPageViewStats(days = 30) {
  const db = await getDb();
  if (!db) return [];
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return db.select({
    path: pageViews.path,
    count: sql<number>`COUNT(*)`,
    date: sql<string>`DATE(${pageViews.createdAt})`
  }).from(pageViews).where(gte(pageViews.createdAt, since)).groupBy(pageViews.path, sql`DATE(${pageViews.createdAt})`).orderBy(desc(sql`COUNT(*)`)).limit(100);
}

export async function getRevenueSummary(days = 30) {
  const db = await getDb();
  if (!db) return [];
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return db.select({
    date: sql<string>`DATE(${orders.createdAt})`,
    revenue: sql<number>`SUM(${orders.total})`,
    count: sql<number>`COUNT(*)`
  }).from(orders).where(and(gte(orders.createdAt, since), eq(orders.status, "delivered")))
    .groupBy(sql`DATE(${orders.createdAt})`).orderBy(sql`DATE(${orders.createdAt})`);
}

export async function getTopProducts(limit = 10) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    productId: orderItems.productId,
    title: orderItems.title,
    totalRevenue: sql<number>`SUM(${orderItems.totalPrice})`,
    totalQuantity: sql<number>`SUM(${orderItems.quantity})`
  }).from(orderItems).groupBy(orderItems.productId, orderItems.title)
    .orderBy(desc(sql`SUM(${orderItems.totalPrice})`)).limit(limit);
}

export async function getAffiliateClickStats(days = 30) {
  const db = await getDb();
  if (!db) return [];
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return db.select({
    slug: affiliateClicks.slug,
    count: sql<number>`COUNT(*)`,
    campaign: affiliateClicks.campaign
  }).from(affiliateClicks).where(gte(affiliateClicks.createdAt, since))
    .groupBy(affiliateClicks.slug, affiliateClicks.campaign)
    .orderBy(desc(sql`COUNT(*)`)).limit(50);
}
