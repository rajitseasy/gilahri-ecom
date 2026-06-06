import {
  bigint,
  boolean,
  decimal,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id:            int("id").autoincrement().primaryKey(),
  openId:        varchar("openId", { length: 64 }).notNull().unique(),
  name:          text("name"),
  email:         varchar("email", { length: 320 }),
  phone:         varchar("phone", { length: 20 }),
  loginMethod:   varchar("loginMethod", { length: 64 }),
  role:          mysqlEnum("role", ["user", "admin", "support"]).default("user").notNull(),
  createdAt:     timestamp("createdAt").defaultNow().notNull(),
  updatedAt:     timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn:  timestamp("lastSignedIn").defaultNow().notNull(),
});
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Addresses ───────────────────────────────────────────────────────────────
export const addresses = mysqlTable("addresses", {
  id:         int("id").autoincrement().primaryKey(),
  userId:     int("userId").notNull(),
  label:      varchar("label", { length: 50 }).default("Home"),
  name:       varchar("name", { length: 120 }).notNull(),
  phone:      varchar("phone", { length: 20 }).notNull(),
  line1:      text("line1").notNull(),
  line2:      text("line2"),
  city:       varchar("city", { length: 80 }).notNull(),
  state:      varchar("state", { length: 80 }).notNull(),
  pincode:    varchar("pincode", { length: 12 }).notNull(),
  country:    varchar("country", { length: 60 }).default("India").notNull(),
  isDefault:  boolean("isDefault").default(false).notNull(),
  createdAt:  timestamp("createdAt").defaultNow().notNull(),
});
export type Address = typeof addresses.$inferSelect;

// ─── Site Settings ────────────────────────────────────────────────────────────
export const siteSettings = mysqlTable("siteSettings", {
  id:             int("id").autoincrement().primaryKey(),
  key:            varchar("key", { length: 120 }).notNull().unique(),
  value:          text("value"),
  updatedAt:      timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  updatedBy:      int("updatedBy"),
});
export type SiteSetting = typeof siteSettings.$inferSelect;

// ─── Audit Logs ───────────────────────────────────────────────────────────────
export const auditLogs = mysqlTable("auditLogs", {
  id:         int("id").autoincrement().primaryKey(),
  actorId:    int("actorId"),
  actorName:  varchar("actorName", { length: 120 }),
  action:     varchar("action", { length: 80 }).notNull(),
  entityType: varchar("entityType", { length: 60 }).notNull(),
  entityId:   varchar("entityId", { length: 60 }),
  before:     json("before"),
  after:      json("after"),
  ip:         varchar("ip", { length: 45 }),
  createdAt:  timestamp("createdAt").defaultNow().notNull(),
});
export type AuditLog = typeof auditLogs.$inferSelect;

// ─── Categories ───────────────────────────────────────────────────────────────
export const categories = mysqlTable("categories", {
  id:           int("id").autoincrement().primaryKey(),
  slug:         varchar("slug", { length: 120 }).notNull().unique(),
  name:         varchar("name", { length: 120 }).notNull(),
  description:  text("description"),
  imageUrl:     text("imageUrl"),
  parentId:     int("parentId"),
  displayOrder: int("displayOrder").default(0).notNull(),
  active:       boolean("active").default(true).notNull(),
  createdAt:    timestamp("createdAt").defaultNow().notNull(),
  updatedAt:    timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Category = typeof categories.$inferSelect;

// ─── Products ─────────────────────────────────────────────────────────────────
export const products = mysqlTable("products", {
  id:               int("id").autoincrement().primaryKey(),
  slug:             varchar("slug", { length: 160 }).notNull().unique(),
  title:            varchar("title", { length: 255 }).notNull(),
  description:      text("description"),
  mode:             mysqlEnum("mode", ["direct", "affiliate"]).default("direct").notNull(),
  categoryId:       int("categoryId"),
  brand:            varchar("brand", { length: 120 }),
  sku:              varchar("sku", { length: 80 }),
  price:            decimal("price", { precision: 10, scale: 2 }),
  compareAtPrice:   decimal("compareAtPrice", { precision: 10, scale: 2 }),
  stock:            int("stock").default(0).notNull(),
  lowStockThreshold: int("lowStockThreshold").default(5),
  images:           json("images").$type<string[]>().default([]),
  tags:             json("tags").$type<string[]>().default([]),
  affiliateLinkId:  int("affiliateLinkId"),
  affiliateUrl:     text("affiliateUrl"),
  shippingClass:    varchar("shippingClass", { length: 60 }),
  status:           mysqlEnum("status", ["draft","active","inactive","out_of_stock","hidden","featured","campaign_only"]).default("draft").notNull(),
  isFeatured:       boolean("isFeatured").default(false).notNull(),
  metaTitle:        varchar("metaTitle", { length: 255 }),
  metaDescription:  text("metaDescription"),
  displayOrder:     int("displayOrder").default(0).notNull(),
  createdAt:        timestamp("createdAt").defaultNow().notNull(),
  updatedAt:        timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Product = typeof products.$inferSelect;

// ─── Product Variants ─────────────────────────────────────────────────────────
export const productVariants = mysqlTable("productVariants", {
  id:          int("id").autoincrement().primaryKey(),
  productId:   int("productId").notNull(),
  label:       varchar("label", { length: 120 }).notNull(),
  attributes:  json("attributes").$type<Record<string, string>>().default({}),
  price:       decimal("price", { precision: 10, scale: 2 }),
  stock:       int("stock").default(0).notNull(),
  sku:         varchar("sku", { length: 80 }),
  imageUrl:    text("imageUrl"),
  active:      boolean("active").default(true).notNull(),
});
export type ProductVariant = typeof productVariants.$inferSelect;

// ─── Pages ────────────────────────────────────────────────────────────────────
export const pages = mysqlTable("pages", {
  id:              int("id").autoincrement().primaryKey(),
  slug:            varchar("slug", { length: 160 }).notNull().unique(),
  title:           varchar("title", { length: 255 }).notNull(),
  type:            mysqlEnum("type", ["landing","affiliate_collection","product_category","commerce","support","policy","blog","campaign"]).default("landing").notNull(),
  visibility:      mysqlEnum("visibility", ["public","hidden","draft","password_protected","scheduled","archived"]).default("draft").notNull(),
  password:        varchar("password", { length: 120 }),
  seoTitle:        varchar("seoTitle", { length: 255 }),
  seoDescription:  text("seoDescription"),
  ogImage:         text("ogImage"),
  canonicalUrl:    text("canonicalUrl"),
  noIndex:         boolean("noIndex").default(false).notNull(),
  publishedAt:     timestamp("publishedAt"),
  scheduledAt:     timestamp("scheduledAt"),
  archivedAt:      timestamp("archivedAt"),
  categoryId:      int("categoryId"),
  maxProducts:     int("maxProducts"),
  sortOrder:       varchar("sortOrder", { length: 40 }).default("displayOrder"),
  createdBy:       int("createdBy"),
  updatedBy:       int("updatedBy"),
  createdAt:       timestamp("createdAt").defaultNow().notNull(),
  updatedAt:       timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Page = typeof pages.$inferSelect;

// ─── Sections ─────────────────────────────────────────────────────────────────
export const sections = mysqlTable("sections", {
  id:           int("id").autoincrement().primaryKey(),
  pageId:       int("pageId").notNull(),
  type:         mysqlEnum("type", ["hero_banner","product_grid","video_grid","affiliate_cards","faq","testimonials","contact_form","policy_block","announcement_bar","custom_html"]).notNull(),
  title:        varchar("title", { length: 255 }),
  config:       json("config").$type<Record<string, unknown>>().default({}),
  displayOrder: int("displayOrder").default(0).notNull(),
  active:       boolean("active").default(true).notNull(),
  audience:     mysqlEnum("audience", ["all","logged_in","logged_out","admin"]).default("all").notNull(),
  startsAt:     timestamp("startsAt"),
  endsAt:       timestamp("endsAt"),
  createdAt:    timestamp("createdAt").defaultNow().notNull(),
  updatedAt:    timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Section = typeof sections.$inferSelect;

// ─── Navigation ───────────────────────────────────────────────────────────────
export const navLinks = mysqlTable("navLinks", {
  id:           int("id").autoincrement().primaryKey(),
  label:        varchar("label", { length: 80 }).notNull(),
  href:         varchar("href", { length: 255 }).notNull(),
  target:       varchar("target", { length: 20 }).default("_self"),
  placement:    mysqlEnum("placement", ["header","footer","mobile"]).default("header").notNull(),
  displayOrder: int("displayOrder").default(0).notNull(),
  active:       boolean("active").default(true).notNull(),
  parentId:     int("parentId"),
});
export type NavLink = typeof navLinks.$inferSelect;

// ─── Affiliate Links ──────────────────────────────────────────────────────────
export const affiliateLinks = mysqlTable("affiliateLinks", {
  id:              int("id").autoincrement().primaryKey(),
  slug:            varchar("slug", { length: 120 }).notNull().unique(),
  title:           varchar("title", { length: 255 }).notNull(),
  targetUrl:       text("targetUrl").notNull(),
  active:          boolean("active").default(true).notNull(),
  imageUrl:        text("imageUrl"),
  description:     text("description"),
  platform:        varchar("platform", { length: 60 }),
  campaign:        varchar("campaign", { length: 120 }),
  medium:          varchar("medium", { length: 60 }),
  source:          varchar("source", { length: 60 }),
  influencer:      varchar("influencer", { length: 120 }),
  appendUtm:       boolean("appendUtm").default(false).notNull(),
  utmParams:       json("utmParams").$type<Record<string, string>>().default({}),
  fallbackUrl:     text("fallbackUrl"),
  clickCount:      int("clickCount").default(0).notNull(),
  createdBy:       int("createdBy"),
  createdAt:       timestamp("createdAt").defaultNow().notNull(),
  updatedAt:       timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type AffiliateLink = typeof affiliateLinks.$inferSelect;

// ─── Affiliate Clicks ─────────────────────────────────────────────────────────
export const affiliateClicks = mysqlTable("affiliateClicks", {
  id:           int("id").autoincrement().primaryKey(),
  linkId:       int("linkId").notNull(),
  slug:         varchar("slug", { length: 120 }).notNull(),
  ip:           varchar("ip", { length: 45 }),
  userAgent:    text("userAgent"),
  referer:      text("referer"),
  country:      varchar("country", { length: 60 }),
  device:       varchar("device", { length: 40 }),
  campaign:     varchar("campaign", { length: 120 }),
  createdAt:    timestamp("createdAt").defaultNow().notNull(),
});
export type AffiliateClick = typeof affiliateClicks.$inferSelect;

// ─── Carts ────────────────────────────────────────────────────────────────────
export const carts = mysqlTable("carts", {
  id:             int("id").autoincrement().primaryKey(),
  sessionId:      varchar("sessionId", { length: 64 }).unique(),
  userId:         int("userId"),
  couponCode:     varchar("couponCode", { length: 40 }),
  couponDiscount: decimal("couponDiscount", { precision: 10, scale: 2 }).default("0"),
  status:         mysqlEnum("status", ["active","abandoned","converted"]).default("active").notNull(),
  createdAt:      timestamp("createdAt").defaultNow().notNull(),
  updatedAt:      timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Cart = typeof carts.$inferSelect;

export const cartItems = mysqlTable("cartItems", {
  id:         int("id").autoincrement().primaryKey(),
  cartId:     int("cartId").notNull(),
  productId:  int("productId").notNull(),
  variantId:  int("variantId"),
  quantity:   int("quantity").default(1).notNull(),
  unitPrice:  decimal("unitPrice", { precision: 10, scale: 2 }).notNull(),
  addedAt:    timestamp("addedAt").defaultNow().notNull(),
});
export type CartItem = typeof cartItems.$inferSelect;

// ─── Coupons ──────────────────────────────────────────────────────────────────
export const coupons = mysqlTable("coupons", {
  id:                  int("id").autoincrement().primaryKey(),
  code:                varchar("code", { length: 40 }).notNull().unique(),
  description:         text("description"),
  active:              boolean("active").default(true).notNull(),
  discountType:        mysqlEnum("discountType", ["percentage","fixed","free_shipping","buy_x_get_y","bundle","store_credit"]).notNull(),
  discountValue:       decimal("discountValue", { precision: 10, scale: 2 }).notNull(),
  maxDiscountAmount:   decimal("maxDiscountAmount", { precision: 10, scale: 2 }),
  minOrderAmount:      decimal("minOrderAmount", { precision: 10, scale: 2 }),
  minItemCount:        int("minItemCount"),
  scope:               mysqlEnum("scope", ["cart","category","product","variant","shipping"]).default("cart").notNull(),
  scopeIds:            json("scopeIds").$type<number[]>().default([]),
  usageLimitGlobal:    int("usageLimitGlobal"),
  usageLimitPerUser:   int("usageLimitPerUser").default(1),
  usageCount:          int("usageCount").default(0).notNull(),
  stackable:           boolean("stackable").default(false).notNull(),
  priority:            int("priority").default(0).notNull(),
  applicability:       mysqlEnum("applicability", ["all","first_time","selected_users","user_group","campaign","email_subscribers"]).default("all").notNull(),
  targetUserIds:       json("targetUserIds").$type<number[]>().default([]),
  paymentMethods:      json("paymentMethods").$type<string[]>().default([]),
  startsAt:            timestamp("startsAt"),
  expiresAt:           timestamp("expiresAt"),
  createdBy:           int("createdBy"),
  createdAt:           timestamp("createdAt").defaultNow().notNull(),
  updatedAt:           timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Coupon = typeof coupons.$inferSelect;

export const couponRedemptions = mysqlTable("couponRedemptions", {
  id:         int("id").autoincrement().primaryKey(),
  couponId:   int("couponId").notNull(),
  userId:     int("userId"),
  orderId:    int("orderId"),
  discount:   decimal("discount", { precision: 10, scale: 2 }).notNull(),
  status:     mysqlEnum("status", ["applied","confirmed","reversed"]).default("applied").notNull(),
  createdAt:  timestamp("createdAt").defaultNow().notNull(),
});
export type CouponRedemption = typeof couponRedemptions.$inferSelect;

// ─── Orders ───────────────────────────────────────────────────────────────────
export const orders = mysqlTable("orders", {
  id:              int("id").autoincrement().primaryKey(),
  orderNumber:     varchar("orderNumber", { length: 20 }).notNull().unique(),
  userId:          int("userId"),
  guestEmail:      varchar("guestEmail", { length: 320 }),
  addressId:       int("addressId"),
  addressSnapshot: json("addressSnapshot").$type<Record<string, string>>(),
  subtotal:        decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  discount:        decimal("discount", { precision: 10, scale: 2 }).default("0").notNull(),
  shipping:        decimal("shipping", { precision: 10, scale: 2 }).default("0").notNull(),
  tax:             decimal("tax", { precision: 10, scale: 2 }).default("0").notNull(),
  total:           decimal("total", { precision: 10, scale: 2 }).notNull(),
  couponCode:      varchar("couponCode", { length: 40 }),
  status:          mysqlEnum("status", ["cart","pending_payment","paid","processing","packed","shipped","delivered","cancelled","refunded","closed"]).default("pending_payment").notNull(),
  notes:           text("notes"),
  trackingNumber:  varchar("trackingNumber", { length: 120 }),
  trackingUrl:     text("trackingUrl"),
  createdAt:       timestamp("createdAt").defaultNow().notNull(),
  updatedAt:       timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  paidAt:          timestamp("paidAt"),
  shippedAt:       timestamp("shippedAt"),
  deliveredAt:     timestamp("deliveredAt"),
});
export type Order = typeof orders.$inferSelect;

export const orderItems = mysqlTable("orderItems", {
  id:           int("id").autoincrement().primaryKey(),
  orderId:      int("orderId").notNull(),
  productId:    int("productId").notNull(),
  variantId:    int("variantId"),
  title:        varchar("title", { length: 255 }).notNull(),
  variantLabel: varchar("variantLabel", { length: 120 }),
  imageUrl:     text("imageUrl"),
  quantity:     int("quantity").notNull(),
  unitPrice:    decimal("unitPrice", { precision: 10, scale: 2 }).notNull(),
  totalPrice:   decimal("totalPrice", { precision: 10, scale: 2 }).notNull(),
});
export type OrderItem = typeof orderItems.$inferSelect;

// ─── Payments ─────────────────────────────────────────────────────────────────
export const payments = mysqlTable("payments", {
  id:               int("id").autoincrement().primaryKey(),
  orderId:          int("orderId").notNull(),
  gateway:          mysqlEnum("gateway", ["razorpay","stripe","cod","manual"]).notNull(),
  gatewayOrderId:   varchar("gatewayOrderId", { length: 120 }),
  gatewayPaymentId: varchar("gatewayPaymentId", { length: 120 }),
  status:           mysqlEnum("status", ["created","pending","paid","failed","refunded"]).default("created").notNull(),
  amount:           decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency:         varchar("currency", { length: 10 }).default("INR").notNull(),
  webhookPayload:   json("webhookPayload"),
  webhookHash:      varchar("webhookHash", { length: 255 }),
  createdAt:        timestamp("createdAt").defaultNow().notNull(),
  updatedAt:        timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Payment = typeof payments.$inferSelect;

// ─── Contact Messages ─────────────────────────────────────────────────────────
export const contactMessages = mysqlTable("contactMessages", {
  id:          int("id").autoincrement().primaryKey(),
  name:        varchar("name", { length: 120 }).notNull(),
  email:       varchar("email", { length: 320 }).notNull(),
  phone:       varchar("phone", { length: 20 }),
  subject:     varchar("subject", { length: 255 }),
  message:     text("message").notNull(),
  category:    varchar("category", { length: 60 }),
  orderId:     int("orderId"),
  status:      mysqlEnum("status", ["new","read","replied","closed"]).default("new").notNull(),
  assignedTo:  int("assignedTo"),
  createdAt:   timestamp("createdAt").defaultNow().notNull(),
  updatedAt:   timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type ContactMessage = typeof contactMessages.$inferSelect;

// ─── Page Views (Analytics) ───────────────────────────────────────────────────
export const pageViews = mysqlTable("pageViews", {
  id:        bigint("id", { mode: "number" }).autoincrement().primaryKey(),
  path:      varchar("path", { length: 255 }).notNull(),
  referrer:  text("referrer"),
  device:    varchar("device", { length: 40 }),
  country:   varchar("country", { length: 60 }),
  sessionId: varchar("sessionId", { length: 64 }),
  userId:    int("userId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type PageView = typeof pageViews.$inferSelect;
