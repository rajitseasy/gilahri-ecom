import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ─── Mock all db functions as named exports ───────────────────────────────────
vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue(null),
  upsertUser: vi.fn().mockResolvedValue(undefined),
  getUserByOpenId: vi.fn().mockResolvedValue(undefined),
  listUsers: vi.fn().mockResolvedValue([]),
  getSiteSettings: vi.fn().mockResolvedValue([]),
  getSiteSetting: vi.fn().mockResolvedValue(null),
  upsertSiteSetting: vi.fn().mockResolvedValue(undefined),
  createAuditLog: vi.fn().mockResolvedValue(undefined),
  listAuditLogs: vi.fn().mockResolvedValue([]),
  listCategories: vi.fn().mockResolvedValue([{ id: 1, name: "Electronics", slug: "electronics", active: true, createdAt: new Date(), updatedAt: new Date() }]),
  createCategory: vi.fn().mockResolvedValue(undefined),
  updateCategory: vi.fn().mockResolvedValue(undefined),
  deleteCategory: vi.fn().mockResolvedValue(undefined),
  listProducts: vi.fn().mockResolvedValue([{ id: 1, title: "Test Product", slug: "test-product", price: "999", mode: "direct", active: true, featured: false, stock: 10, images: "[]", createdAt: new Date(), updatedAt: new Date() }]),
  getProductBySlug: vi.fn().mockResolvedValue({ id: 1, title: "Test", slug: "test", price: "999", stock: 10, active: true, images: "[]" }),
  getProductById: vi.fn().mockResolvedValue({ id: 1, title: "Test", slug: "test", price: "999", stock: 10, active: true }),
  createProduct: vi.fn().mockResolvedValue(undefined),
  updateProduct: vi.fn().mockResolvedValue(undefined),
  deleteProduct: vi.fn().mockResolvedValue(undefined),
  listAffiliateLinks: vi.fn().mockResolvedValue([{ id: 1, slug: "test-link", title: "Test Link", targetUrl: "https://amazon.in/test", active: true, clickCount: 5, createdAt: new Date(), updatedAt: new Date() }]),
  getAffiliateLinkBySlug: vi.fn().mockResolvedValue({ id: 1, slug: "test-link", title: "Test Link", targetUrl: "https://amazon.in/test", active: true, clickCount: 5 }),
  createAffiliateLink: vi.fn().mockResolvedValue(undefined),
  updateAffiliateLink: vi.fn().mockResolvedValue(undefined),
  deleteAffiliateLink: vi.fn().mockResolvedValue(undefined),
  trackAffiliateClick: vi.fn().mockResolvedValue(undefined),
  recordAffiliateClick: vi.fn().mockResolvedValue(undefined),
  getUserCouponRedemptionCount: vi.fn().mockResolvedValue(0),
  listCoupons: vi.fn().mockResolvedValue([{ id: 1, code: "SAVE20", discountType: "percentage", discountValue: "20", active: true, usageCount: 0, createdAt: new Date(), updatedAt: new Date() }]),
  getCouponByCode: vi.fn().mockResolvedValue({ id: 1, code: "SAVE20", discountType: "percentage", discountValue: "20", active: true, usageCount: 0, usageLimitGlobal: null, minOrderAmount: null }),
  createCoupon: vi.fn().mockResolvedValue(undefined),
  updateCoupon: vi.fn().mockResolvedValue(undefined),
  listOrders: vi.fn().mockResolvedValue([]),
  getOrdersByUser: vi.fn().mockResolvedValue([]),
  getOrderById: vi.fn().mockResolvedValue(null),
  createOrder: vi.fn().mockResolvedValue({ id: 1, orderNumber: "ORD-001" }),
  updateOrderStatus: vi.fn().mockResolvedValue(undefined),
  listPages: vi.fn().mockResolvedValue([]),
  getPageBySlug: vi.fn().mockResolvedValue(null),
  getPageById: vi.fn().mockResolvedValue(null),
  createPage: vi.fn().mockResolvedValue(undefined),
  updatePage: vi.fn().mockResolvedValue(undefined),
  deletePage: vi.fn().mockResolvedValue(undefined),
  listContactMessages: vi.fn().mockResolvedValue([]),
  createContactMessage: vi.fn().mockResolvedValue(undefined),
  updateContactMessageStatus: vi.fn().mockResolvedValue(undefined),
  listUserAddresses: vi.fn().mockResolvedValue([]),
  createAddress: vi.fn().mockResolvedValue(undefined),
  updateAddress: vi.fn().mockResolvedValue(undefined),
  deleteAddress: vi.fn().mockResolvedValue(undefined),
  getCartWithItems: vi.fn().mockResolvedValue({ id: 1, userId: 2, items: [] }),
  upsertCartItem: vi.fn().mockResolvedValue(undefined),
  removeCartItem: vi.fn().mockResolvedValue(undefined),
  clearCart: vi.fn().mockResolvedValue(undefined),
  recordPageView: vi.fn().mockResolvedValue(undefined),
  getPageViewStats: vi.fn().mockResolvedValue([]),
  getAffiliateClickStats: vi.fn().mockResolvedValue([]),
  listNavLinks: vi.fn().mockResolvedValue([]),
  createNavLink: vi.fn().mockResolvedValue(undefined),
  updateNavLink: vi.fn().mockResolvedValue(undefined),
  deleteNavLink: vi.fn().mockResolvedValue(undefined),
  listSections: vi.fn().mockResolvedValue([]),
  createSection: vi.fn().mockResolvedValue(undefined),
  updateSection: vi.fn().mockResolvedValue(undefined),
  deleteSection: vi.fn().mockResolvedValue(undefined),
  listProductVariants: vi.fn().mockResolvedValue([]),
  createProductVariant: vi.fn().mockResolvedValue(undefined),
  updateProductVariant: vi.fn().mockResolvedValue(undefined),
  deleteProductVariant: vi.fn().mockResolvedValue(undefined),
  getAdminStats: vi.fn().mockResolvedValue({ totalOrders: 0, totalRevenue: "0", totalProducts: 0, totalUsers: 0 }),
  listAdminUsers: vi.fn().mockResolvedValue([]),
  updateUserRole: vi.fn().mockResolvedValue(undefined),
}));

// ─── Context Factories ────────────────────────────────────────────────────────
function makeAdminCtx(): TrpcContext {
  return {
    user: { id: 1, openId: "admin-1", name: "Admin", email: "admin@test.com", loginMethod: "manus", role: "admin", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
    req: { protocol: "https", headers: {} } as any,
    res: { clearCookie: vi.fn() } as any,
  };
}

function makeUserCtx(): TrpcContext {
  return {
    user: { id: 2, openId: "user-1", name: "User", email: "user@test.com", loginMethod: "manus", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
    req: { protocol: "https", headers: {} } as any,
    res: { clearCookie: vi.fn() } as any,
  };
}

function makeGuestCtx(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as any,
    res: { clearCookie: vi.fn() } as any,
  };
}

// ─── Auth Tests ───────────────────────────────────────────────────────────────
describe("auth", () => {
  it("returns current user for authenticated session", async () => {
    const caller = appRouter.createCaller(makeUserCtx());
    const result = await caller.auth.me();
    expect(result).toMatchObject({ id: 2, role: "user" });
  });

  it("returns null for unauthenticated session", async () => {
    const caller = appRouter.createCaller(makeGuestCtx());
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("logout clears session cookie", async () => {
    const ctx = makeUserCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
    expect(ctx.res.clearCookie).toHaveBeenCalled();
  });
});

// ─── Categories Tests ─────────────────────────────────────────────────────────
describe("categories", () => {
  it("lists categories publicly", async () => {
    const caller = appRouter.createCaller(makeGuestCtx());
    const result = await caller.categories.list({ activeOnly: true });
    expect(Array.isArray(result)).toBe(true);
  });

  it("admin can create a category", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    await expect(caller.categories.create({ name: "Electronics", slug: "electronics" })).resolves.not.toThrow();
  });

  it("non-admin cannot create a category", async () => {
    const caller = appRouter.createCaller(makeUserCtx());
    await expect(caller.categories.create({ name: "Electronics", slug: "electronics" })).rejects.toThrow();
  });

  it("guest cannot create a category", async () => {
    const caller = appRouter.createCaller(makeGuestCtx());
    await expect(caller.categories.create({ name: "Electronics", slug: "electronics" })).rejects.toThrow();
  });
});

// ─── Products Tests ───────────────────────────────────────────────────────────
describe("products", () => {
  it("lists products publicly", async () => {
    const caller = appRouter.createCaller(makeGuestCtx());
    const result = await caller.products.list({ limit: 10 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("admin can create a product", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    await expect(caller.products.create({ title: "Test Product", slug: "test-product", price: "999", mode: "direct" })).resolves.not.toThrow();
  });

  it("non-admin cannot create a product", async () => {
    const caller = appRouter.createCaller(makeUserCtx());
    await expect(caller.products.create({ title: "Test", slug: "test", price: "999", mode: "direct" })).rejects.toThrow();
  });

  it("admin can delete a product", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    await expect(caller.products.delete({ id: 1 })).resolves.not.toThrow();
  });
});

// ─── Affiliate Tests ──────────────────────────────────────────────────────────
describe("affiliate", () => {
  it("lists affiliate links publicly", async () => {
    const caller = appRouter.createCaller(makeGuestCtx());
    const result = await caller.affiliate.listPublic();
    expect(Array.isArray(result)).toBe(true);
  });

  it("admin can create an affiliate link", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    await expect(caller.affiliate.create({ slug: "test-link", title: "Test Link", targetUrl: "https://amazon.in/test" })).resolves.not.toThrow();
  });

  it("non-admin cannot create an affiliate link", async () => {
    const caller = appRouter.createCaller(makeUserCtx());
    await expect(caller.affiliate.create({ slug: "test", title: "Test", targetUrl: "https://amazon.in/test" })).rejects.toThrow();
  });

  it("tracks affiliate click and returns redirect URL", async () => {
    const caller = appRouter.createCaller(makeGuestCtx());
    const result = await caller.affiliate.redirect({ slug: "test-link" });
    expect(result).toHaveProperty("redirect");
    expect(result.found).toBe(true);
  });
});

// ─── Coupon Tests ─────────────────────────────────────────────────────────────
describe("coupons", () => {
  it("admin can create a coupon", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    await expect(caller.coupons.create({ code: "SAVE20", discountType: "percentage", discountValue: "20" })).resolves.not.toThrow();
  });

  it("validates a valid coupon code via cart.validateCoupon", async () => {
    const caller = appRouter.createCaller(makeGuestCtx());
    const result = await caller.cart.validateCoupon({ code: "SAVE20", cartTotal: 1000 });
    expect(result).toHaveProperty("valid");
    expect(result.valid).toBe(true);
  });

  it("rejects coupon when order amount is below minimum", async () => {
    const dbMod = await import("./db");
    vi.mocked(dbMod.getCouponByCode).mockResolvedValueOnce({ id: 1, code: "SAVE20", discountType: "percentage", discountValue: "20", active: true, usageCount: 0, usageLimitGlobal: null, minOrderAmount: "500" } as any);
    const caller = appRouter.createCaller(makeGuestCtx());
    await expect(caller.cart.validateCoupon({ code: "SAVE20", cartTotal: 200 })).rejects.toThrow();
  });

  it("rejects inactive coupon", async () => {
    const dbMod = await import("./db");
    vi.mocked(dbMod.getCouponByCode).mockResolvedValueOnce({ id: 1, code: "INACTIVE", discountType: "percentage", discountValue: "10", active: false, usageCount: 0, usageLimitGlobal: null, minOrderAmount: null } as any);
    const caller = appRouter.createCaller(makeGuestCtx());
    await expect(caller.cart.validateCoupon({ code: "INACTIVE", cartTotal: 1000 })).rejects.toThrow();
  });

  it("rejects coupon when usage limit is reached", async () => {
    const dbMod = await import("./db");
    vi.mocked(dbMod.getCouponByCode).mockResolvedValueOnce({ id: 1, code: "MAXED", discountType: "fixed", discountValue: "50", active: true, usageCount: 100, usageLimitGlobal: 100, minOrderAmount: null } as any);
    const caller = appRouter.createCaller(makeGuestCtx());
    await expect(caller.cart.validateCoupon({ code: "MAXED", cartTotal: 1000 })).rejects.toThrow();
  });
});

// ─── Settings Tests ───────────────────────────────────────────────────────────
describe("settings", () => {
  it("fetches all settings publicly", async () => {
    const caller = appRouter.createCaller(makeGuestCtx());
    const result = await caller.settings.getAll();
    expect(Array.isArray(result)).toBe(true);
  });

  it("admin can set a setting", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    await expect(caller.settings.set({ key: "siteName", value: "My Store" })).resolves.not.toThrow();
  });

  it("admin can bulk set settings", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    await expect(caller.settings.setBulk([{ key: "siteName", value: "My Store" }, { key: "currency", value: "INR" }])).resolves.not.toThrow();
  });

  it("non-admin cannot set settings", async () => {
    const caller = appRouter.createCaller(makeUserCtx());
    await expect(caller.settings.set({ key: "siteName", value: "Hack" })).rejects.toThrow();
  });
});

// ─── Contact Tests ────────────────────────────────────────────────────────────
describe("contact", () => {
  it("anyone can submit a contact message", async () => {
    const caller = appRouter.createCaller(makeGuestCtx());
    await expect(caller.contact.submit({ name: "John", email: "john@test.com", message: "Hello, I need help with my order please!" })).resolves.not.toThrow();
  });

  it("admin can list contact messages", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    const result = await caller.contact.list({ limit: 20 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("non-admin cannot list contact messages", async () => {
    const caller = appRouter.createCaller(makeUserCtx());
    await expect(caller.contact.list({ limit: 20 })).rejects.toThrow();
  });
});

// ─── Pages Tests ─────────────────────────────────────────────────────────────
describe("pages", () => {
  it("lists pages publicly", async () => {
    const caller = appRouter.createCaller(makeGuestCtx());
    const result = await caller.pages.list({ limit: 10 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("admin can create a page", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    await expect(caller.pages.create({ title: "About Us", slug: "about-us" })).resolves.not.toThrow();
  });

  it("admin can publish a page", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    await expect(caller.pages.publish({ id: 1 })).resolves.not.toThrow();
  });
});

// ─── Analytics Tests ─────────────────────────────────────────────────────────
describe("analytics", () => {
  it("records a page view", async () => {
    const caller = appRouter.createCaller(makeGuestCtx());
    await expect(caller.analytics.trackPageView({ path: "/products", referrer: "google.com" })).resolves.not.toThrow();
  });

  it("admin can view page view stats", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    const result = await caller.analytics.pageViews({ days: 30 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("non-admin cannot view analytics", async () => {
    const caller = appRouter.createCaller(makeUserCtx());
    await expect(caller.analytics.pageViews({ days: 30 })).rejects.toThrow();
  });
});

// ─── Audit Log Tests ──────────────────────────────────────────────────────────
describe("auditLogs", () => {
  it("admin can view audit logs", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    const result = await caller.auditLogs.list({ limit: 50 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("non-admin cannot view audit logs", async () => {
    const caller = appRouter.createCaller(makeUserCtx());
    await expect(caller.auditLogs.list({ limit: 50 })).rejects.toThrow();
  });
});
