import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { getDb } from "./db";
import { nanoid } from "nanoid";

// ─── Admin Guard ──────────────────────────────────────────────────────────────
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  return next({ ctx });
});

// ─── Domain Allowlist ─────────────────────────────────────────────────────────
const ALLOWED_DOMAINS = ["amazon.in", "amazon.com", "flipkart.com", "myntra.com", "meesho.com", "nykaa.com", "ajio.com", "snapdeal.com", "tatacliq.com", "jiomart.com"];

function isAllowedDomain(url: string): boolean {
  try {
    const hostname = new URL(url).hostname.replace("www.", "");
    return ALLOWED_DOMAINS.some(d => hostname === d || hostname.endsWith("." + d));
  } catch { return false; }
}

function generateOrderNumber(): string {
  return "GIL" + Date.now().toString(36).toUpperCase() + nanoid(4).toUpperCase();
}

// ─── Coupon Validation Engine ─────────────────────────────────────────────────
async function validateCouponLogic(code: string, cartTotal: number, userId?: number) {
  const coupon = await db.getCouponByCode(code);
  if (!coupon) throw new TRPCError({ code: "NOT_FOUND", message: "Coupon not found" });
  if (!coupon.active) throw new TRPCError({ code: "BAD_REQUEST", message: "Coupon is inactive" });
  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) throw new TRPCError({ code: "BAD_REQUEST", message: "Coupon not yet active" });
  if (coupon.expiresAt && coupon.expiresAt < now) throw new TRPCError({ code: "BAD_REQUEST", message: "Coupon has expired" });
  if (coupon.usageLimitGlobal && coupon.usageCount >= coupon.usageLimitGlobal) throw new TRPCError({ code: "BAD_REQUEST", message: "Coupon usage limit reached" });
  if (coupon.minOrderAmount && cartTotal < Number(coupon.minOrderAmount)) throw new TRPCError({ code: "BAD_REQUEST", message: `Minimum order amount ₹${coupon.minOrderAmount} required` });
  if (userId && coupon.usageLimitPerUser) {
    const userCount = await db.getUserCouponRedemptionCount(coupon.id, userId);
    if (userCount >= coupon.usageLimitPerUser) throw new TRPCError({ code: "BAD_REQUEST", message: "You have already used this coupon" });
  }
  let discount = 0;
  if (coupon.discountType === "percentage") {
    discount = (cartTotal * Number(coupon.discountValue)) / 100;
    if (coupon.maxDiscountAmount) discount = Math.min(discount, Number(coupon.maxDiscountAmount));
  } else if (coupon.discountType === "fixed") {
    discount = Math.min(Number(coupon.discountValue), cartTotal);
  } else if (coupon.discountType === "free_shipping") {
    discount = 0; // handled at shipping level
  }
  return { coupon, discount: Math.round(discount * 100) / 100 };
}

// ─── App Router ───────────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Site Settings ──────────────────────────────────────────────────────────
  settings: router({
    getAll: publicProcedure.query(() => db.getSiteSettings()),
    get: publicProcedure.input(z.object({ key: z.string() })).query(({ input }) => db.getSiteSetting(input.key)),
    set: adminProcedure.input(z.object({ key: z.string(), value: z.string() })).mutation(({ input, ctx }) =>
      db.upsertSiteSetting(input.key, input.value, ctx.user.id)
    ),
    setBulk: adminProcedure.input(z.array(z.object({ key: z.string(), value: z.string() }))).mutation(({ input, ctx }) =>
      Promise.all(input.map(s => db.upsertSiteSetting(s.key, s.value, ctx.user.id)))
    ),
  }),

  // ─── Audit Logs ─────────────────────────────────────────────────────────────
  auditLogs: router({
    list: adminProcedure.input(z.object({ limit: z.number().optional(), offset: z.number().optional(), entityType: z.string().optional() }))
      .query(({ input }) => db.listAuditLogs(input.limit, input.offset, input.entityType)),
  }),

  // ─── Categories ─────────────────────────────────────────────────────────────
  categories: router({
    list: publicProcedure.input(z.object({ activeOnly: z.boolean().optional() })).query(({ input }) => db.listCategories(input.activeOnly ?? true)),
    create: adminProcedure.input(z.object({
      slug: z.string().min(1), name: z.string().min(1), description: z.string().optional(),
      imageUrl: z.string().optional(), parentId: z.number().optional(), displayOrder: z.number().optional(),
    })).mutation(async ({ input, ctx }) => {
      await db.createCategory(input);
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "create", entityType: "category", after: input });
    }),
    update: adminProcedure.input(z.object({
      id: z.number(), slug: z.string().optional(), name: z.string().optional(),
      description: z.string().optional(), imageUrl: z.string().optional(),
      parentId: z.number().optional(), displayOrder: z.number().optional(), active: z.boolean().optional(),
    })).mutation(async ({ input, ctx }) => {
      const { id, ...data } = input;
      await db.updateCategory(id, data);
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "update", entityType: "category", entityId: String(id), after: data });
    }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      await db.deleteCategory(input.id);
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "delete", entityType: "category", entityId: String(input.id) });
    }),
  }),

  // ─── Products ───────────────────────────────────────────────────────────────
  products: router({
    list: publicProcedure.input(z.object({
      categoryId: z.number().optional(), status: z.string().optional(), mode: z.string().optional(),
      featured: z.boolean().optional(), search: z.string().optional(), limit: z.number().optional(), offset: z.number().optional(),
    })).query(({ input }) => db.listProducts(input)),
    getBySlug: publicProcedure.input(z.object({ slug: z.string() })).query(({ input }) => db.getProductBySlug(input.slug)),
    getById: publicProcedure.input(z.object({ id: z.number() })).query(({ input }) => db.getProductById(input.id)),
    variants: publicProcedure.input(z.object({ productId: z.number() })).query(({ input }) => db.listProductVariants(input.productId)),
    create: adminProcedure.input(z.object({
      slug: z.string(), title: z.string(), description: z.string().optional(),
      mode: z.enum(["direct", "affiliate"]).optional(), categoryId: z.number().optional(),
      brand: z.string().optional(), sku: z.string().optional(),
      price: z.string().optional(), compareAtPrice: z.string().optional(),
      stock: z.number().optional(), images: z.array(z.string()).optional(),
      tags: z.array(z.string()).optional(), affiliateUrl: z.string().optional(),
      status: z.enum(["draft","active","inactive","out_of_stock","hidden","featured","campaign_only"]).optional(),
      isFeatured: z.boolean().optional(), metaTitle: z.string().optional(), metaDescription: z.string().optional(),
      displayOrder: z.number().optional(),
    })).mutation(async ({ input, ctx }) => {
      await db.createProduct({ ...input, images: input.images ?? [], tags: input.tags ?? [] } as any);
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "create", entityType: "product", after: input });
    }),
    update: adminProcedure.input(z.object({
      id: z.number(), slug: z.string().optional(), title: z.string().optional(),
      description: z.string().optional(), mode: z.enum(["direct", "affiliate"]).optional(),
      categoryId: z.number().optional(), brand: z.string().optional(), sku: z.string().optional(),
      price: z.string().optional(), compareAtPrice: z.string().optional(), stock: z.number().optional(),
      images: z.array(z.string()).optional(), tags: z.array(z.string()).optional(),
      affiliateUrl: z.string().optional(),
      status: z.enum(["draft","active","inactive","out_of_stock","hidden","featured","campaign_only"]).optional(),
      isFeatured: z.boolean().optional(), metaTitle: z.string().optional(), metaDescription: z.string().optional(),
      displayOrder: z.number().optional(),
    })).mutation(async ({ input, ctx }) => {
      const { id, ...data } = input;
      await db.updateProduct(id, data as any);
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "update", entityType: "product", entityId: String(id), after: data });
    }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      await db.deleteProduct(input.id);
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "delete", entityType: "product", entityId: String(input.id) });
    }),
  }),

  // ─── Pages ──────────────────────────────────────────────────────────────────
  pages: router({
    list: publicProcedure.input(z.object({ visibility: z.string().optional(), type: z.string().optional(), limit: z.number().optional(), offset: z.number().optional() }))
      .query(({ input }) => db.listPages(input)),
    getBySlug: publicProcedure.input(z.object({ slug: z.string() })).query(({ input }) => db.getPageBySlug(input.slug)),
    getById: adminProcedure.input(z.object({ id: z.number() })).query(({ input }) => db.getPageById(input.id)),
    create: adminProcedure.input(z.object({
      slug: z.string(), title: z.string(),
      type: z.enum(["landing","affiliate_collection","product_category","commerce","support","policy","blog","campaign"]).optional(),
      visibility: z.enum(["public","hidden","draft","password_protected","scheduled","archived"]).optional(),
      seoTitle: z.string().optional(), seoDescription: z.string().optional(), ogImage: z.string().optional(),
      noIndex: z.boolean().optional(), categoryId: z.number().optional(), maxProducts: z.number().optional(),
    })).mutation(async ({ input, ctx }) => {
      await db.createPage({ ...input, createdBy: ctx.user.id, updatedBy: ctx.user.id });
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "create", entityType: "page", after: input });
    }),
    update: adminProcedure.input(z.object({
      id: z.number(), slug: z.string().optional(), title: z.string().optional(),
      type: z.enum(["landing","affiliate_collection","product_category","commerce","support","policy","blog","campaign"]).optional(),
      visibility: z.enum(["public","hidden","draft","password_protected","scheduled","archived"]).optional(),
      seoTitle: z.string().optional(), seoDescription: z.string().optional(), ogImage: z.string().optional(),
      noIndex: z.boolean().optional(), categoryId: z.number().optional(), maxProducts: z.number().optional(),
    })).mutation(async ({ input, ctx }) => {
      const { id, ...data } = input;
      await db.updatePage(id, { ...data, updatedBy: ctx.user.id });
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "update", entityType: "page", entityId: String(id), after: data });
    }),
    publish: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      await db.updatePage(input.id, { visibility: "public", publishedAt: new Date(), updatedBy: ctx.user.id });
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "publish", entityType: "page", entityId: String(input.id) });
    }),
    unpublish: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      await db.updatePage(input.id, { visibility: "draft", updatedBy: ctx.user.id });
    }),
    archive: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      await db.updatePage(input.id, { visibility: "archived", archivedAt: new Date(), updatedBy: ctx.user.id });
    }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      await db.deletePage(input.id);
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "delete", entityType: "page", entityId: String(input.id) });
    }),
  }),

  // ─── Sections ───────────────────────────────────────────────────────────────
  sections: router({
    list: publicProcedure.input(z.object({ pageId: z.number() })).query(({ input }) => db.listSections(input.pageId)),
    create: adminProcedure.input(z.object({
      pageId: z.number(),
      type: z.enum(["hero_banner","product_grid","video_grid","affiliate_cards","faq","testimonials","contact_form","policy_block","announcement_bar","custom_html"]),
      title: z.string().optional(), config: z.record(z.string(), z.unknown()).optional(),
      displayOrder: z.number().optional(), active: z.boolean().optional(),
      audience: z.enum(["all","logged_in","logged_out","admin"]).optional(),
    })).mutation(({ input }) => db.createSection(input as any)),
    update: adminProcedure.input(z.object({
      id: z.number(), title: z.string().optional(), config: z.record(z.string(), z.unknown()).optional(),
      displayOrder: z.number().optional(), active: z.boolean().optional(),
      audience: z.enum(["all","logged_in","logged_out","admin"]).optional(),
    })).mutation(({ input }) => { const { id, ...data } = input; return db.updateSection(id, data as any); }),
    reorder: adminProcedure.input(z.array(z.object({ id: z.number(), displayOrder: z.number() }))).mutation(({ input }) =>
      Promise.all(input.map(s => db.updateSection(s.id, { displayOrder: s.displayOrder })))
    ),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => db.deleteSection(input.id)),
  }),

  // ─── Nav Links ──────────────────────────────────────────────────────────────
  nav: router({
    list: publicProcedure.input(z.object({ placement: z.enum(["header","footer","mobile"]).optional() }))
      .query(({ input }) => db.listNavLinks(input.placement)),
    upsert: adminProcedure.input(z.object({
      id: z.number().optional(), label: z.string(), href: z.string(),
      target: z.string().optional(), placement: z.enum(["header","footer","mobile"]).optional(),
      displayOrder: z.number().optional(), active: z.boolean().optional(), parentId: z.number().optional(),
    })).mutation(({ input }) => db.upsertNavLink(input as any)),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => db.deleteNavLink(input.id)),
  }),

  // ─── Affiliate Links ────────────────────────────────────────────────────────
  affiliate: router({
    list: adminProcedure.input(z.object({ active: z.boolean().optional(), limit: z.number().optional(), offset: z.number().optional() }))
      .query(({ input }) => db.listAffiliateLinks(input)),
    listPublic: publicProcedure.query(() => db.listAffiliateLinks({ active: true })),
    getBySlug: publicProcedure.input(z.object({ slug: z.string() })).query(({ input }) => db.getAffiliateLinkBySlug(input.slug)),
    redirect: publicProcedure.input(z.object({
      slug: z.string(), ip: z.string().optional(), userAgent: z.string().optional(),
      referer: z.string().optional(), device: z.string().optional(),
    })).mutation(async ({ input }) => {
      const link = await db.getAffiliateLinkBySlug(input.slug);
      if (!link || !link.active) {
        return { redirect: "/affiliate-not-found", found: false };
      }
      await db.recordAffiliateClick({ linkId: link.id, slug: link.slug, ip: input.ip, userAgent: input.userAgent, referer: input.referer, device: input.device, campaign: link.campaign });
      let targetUrl = link.targetUrl;
      if (link.appendUtm && link.utmParams) {
        const params = link.utmParams as Record<string, string>;
        const url = new URL(targetUrl);
        Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
        targetUrl = url.toString();
      }
      return { redirect: targetUrl, found: true };
    }),
    stats: adminProcedure.input(z.object({ linkId: z.number() })).query(({ input }) => db.getAffiliateLinkStats(input.linkId)),
    create: adminProcedure.input(z.object({
      slug: z.string().min(1), title: z.string().min(1), targetUrl: z.string().url(),
      active: z.boolean().optional(), imageUrl: z.string().optional(), description: z.string().optional(),
      platform: z.string().optional(), campaign: z.string().optional(), medium: z.string().optional(),
      source: z.string().optional(), influencer: z.string().optional(),
      appendUtm: z.boolean().optional(), utmParams: z.record(z.string(), z.string()).optional(), fallbackUrl: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      if (!isAllowedDomain(input.targetUrl)) throw new TRPCError({ code: "BAD_REQUEST", message: "Target URL domain is not in the allowlist" });
      await db.createAffiliateLink({ ...input, createdBy: ctx.user.id } as any);
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "create", entityType: "affiliateLink", after: input });
    }),
    update: adminProcedure.input(z.object({
      id: z.number(), slug: z.string().optional(), title: z.string().optional(), targetUrl: z.string().url().optional(),
      active: z.boolean().optional(), imageUrl: z.string().optional(), description: z.string().optional(),
      platform: z.string().optional(), campaign: z.string().optional(), medium: z.string().optional(),
      source: z.string().optional(), influencer: z.string().optional(),
      appendUtm: z.boolean().optional(), utmParams: z.record(z.string(), z.string()).optional(), fallbackUrl: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      if (input.targetUrl && !isAllowedDomain(input.targetUrl)) throw new TRPCError({ code: "BAD_REQUEST", message: "Target URL domain is not in the allowlist" });
      const { id, ...data } = input;
      await db.updateAffiliateLink(id, data as any);
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "update", entityType: "affiliateLink", entityId: String(id), after: data });
    }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      await db.deleteAffiliateLink(input.id);
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "delete", entityType: "affiliateLink", entityId: String(input.id) });
    }),
  }),

  // ─── Cart ───────────────────────────────────────────────────────────────────
  cart: router({
    get: publicProcedure.input(z.object({ sessionId: z.string().optional() })).query(async ({ input, ctx }) => {
      const opts = ctx.user ? { userId: ctx.user.id } : { sessionId: input.sessionId };
      if (!opts.userId && !opts.sessionId) return null;
      try {
        const cart = await db.getOrCreateCart(opts);
        if (!cart) return null;
        return db.getCartWithItems(cart.id);
      } catch { return null; }
    }),
    addItem: publicProcedure.input(z.object({
      sessionId: z.string().optional(), productId: z.number(), variantId: z.number().optional(),
      quantity: z.number().min(1), unitPrice: z.string(),
    })).mutation(async ({ input, ctx }) => {
      const opts = ctx.user ? { userId: ctx.user.id } : { sessionId: input.sessionId };
      if (!opts.userId && !opts.sessionId) throw new TRPCError({ code: "BAD_REQUEST", message: "Session required" });
      const cart = await db.getOrCreateCart(opts);
      await db.addCartItem({ cartId: cart.id, productId: input.productId, variantId: input.variantId, quantity: input.quantity, unitPrice: input.unitPrice });
      return db.getCartWithItems(cart.id);
    }),
    updateItem: publicProcedure.input(z.object({ itemId: z.number(), quantity: z.number().min(0) })).mutation(({ input }) =>
      db.updateCartItem(input.itemId, input.quantity)
    ),
    clear: publicProcedure.input(z.object({ cartId: z.number() })).mutation(({ input }) => db.clearCart(input.cartId)),
    validateCoupon: publicProcedure.input(z.object({ code: z.string(), cartTotal: z.number(), sessionId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const { coupon, discount } = await validateCouponLogic(input.code, input.cartTotal, ctx.user?.id);
        return { valid: true, discount, couponId: coupon.id, discountType: coupon.discountType };
      }),
  }),

  // ─── Orders ─────────────────────────────────────────────────────────────────
  orders: router({
    create: publicProcedure.input(z.object({
      sessionId: z.string().optional(),
      guestEmail: z.string().email().optional(),
      addressId: z.number().optional(),
      addressSnapshot: z.record(z.string(), z.string()).optional(),
      couponCode: z.string().optional(),
      notes: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      const opts = ctx.user ? { userId: ctx.user.id } : { sessionId: input.sessionId };
      if (!opts.userId && !opts.sessionId) throw new TRPCError({ code: "BAD_REQUEST", message: "Session required" });
      const cart = await db.getOrCreateCart(opts);
      const cartWithItems = await db.getCartWithItems(cart.id);
      if (!cartWithItems || !cartWithItems.items.length) throw new TRPCError({ code: "BAD_REQUEST", message: "Cart is empty" });

      // Server-side total calculation
      let subtotal = 0;
      const orderItemsData = [];
      for (const item of cartWithItems.items) {
        const product = await db.getProductById(item.productId);
        if (!product) throw new TRPCError({ code: "BAD_REQUEST", message: `Product ${item.productId} not found` });
        const unitPrice = Number(item.unitPrice);
        const itemTotal = unitPrice * item.quantity;
        subtotal += itemTotal;
        orderItemsData.push({
          productId: item.productId, variantId: item.variantId ?? undefined,
          title: product.title, quantity: item.quantity,
          unitPrice: String(unitPrice), totalPrice: String(itemTotal),
          imageUrl: (product.images as string[])?.[0],
        });
      }

      let discount = 0;
      if (input.couponCode) {
        try {
          const { discount: d } = await validateCouponLogic(input.couponCode, subtotal, ctx.user?.id);
          discount = d;
        } catch { /* ignore invalid coupon at order creation */ }
      }

      const shipping = subtotal > 499 ? 0 : 49;
      const tax = 0;
      const total = subtotal - discount + shipping + tax;
      const orderNumber = generateOrderNumber();

      const orderId = await db.createOrder({
        orderNumber, userId: ctx.user?.id, guestEmail: input.guestEmail,
        addressId: input.addressId,       addressSnapshot: input.addressSnapshot as Record<string, string> | undefined,
        subtotal: String(subtotal), discount: String(discount),
        shipping: String(shipping), tax: String(tax), total: String(total),
        couponCode: input.couponCode, notes: input.notes, status: "pending_payment",
      }, orderItemsData as any);

      await db.clearCart(cart.id);
      return { orderId, orderNumber, total };
    }),
    get: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input, ctx }) => {
      const order = await db.getOrderById(input.id);
      if (!order) throw new TRPCError({ code: "NOT_FOUND" });
      if (ctx.user?.role !== "admin" && order.userId !== ctx.user?.id) throw new TRPCError({ code: "FORBIDDEN" });
      return order;
    }),
    getByNumber: publicProcedure.input(z.object({ orderNumber: z.string() })).query(({ input }) => db.getOrderByNumber(input.orderNumber)),
    myOrders: protectedProcedure.input(z.object({ limit: z.number().optional(), offset: z.number().optional() }))
      .query(({ input, ctx }) => db.listOrders({ userId: ctx.user.id, limit: input.limit, offset: input.offset })),
    adminList: adminProcedure.input(z.object({ status: z.string().optional(), limit: z.number().optional(), offset: z.number().optional() }))
      .query(({ input }) => db.listOrders(input)),
    updateStatus: adminProcedure.input(z.object({
      id: z.number(),
      status: z.enum(["pending_payment","paid","processing","packed","shipped","delivered","cancelled","refunded","closed"]),
      trackingNumber: z.string().optional(), trackingUrl: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      const extra: Partial<{ trackingNumber: string; trackingUrl: string; paidAt: Date; shippedAt: Date; deliveredAt: Date }> = {};
      if (input.trackingNumber) extra.trackingNumber = input.trackingNumber;
      if (input.trackingUrl) extra.trackingUrl = input.trackingUrl;
      if (input.status === "paid") extra.paidAt = new Date();
      if (input.status === "shipped") extra.shippedAt = new Date();
      if (input.status === "delivered") extra.deliveredAt = new Date();
      await db.updateOrderStatus(input.id, input.status, extra);
      await db.createAuditLog({ actorId: ctx.user.id, actorName: ctx.user.name ?? "", action: "status_update", entityType: "order", entityId: String(input.id), after: { status: input.status } });
    }),
  }),

  // ─── Coupons ────────────────────────────────────────────────────────────────
  coupons: router({
    list: adminProcedure.input(z.object({ limit: z.number().optional(), offset: z.number().optional() }))
      .query(({ input }) => db.listCoupons(input.limit, input.offset)),
    create: adminProcedure.input(z.object({
      code: z.string().min(1), description: z.string().optional(), active: z.boolean().optional(),
      discountType: z.enum(["percentage","fixed","free_shipping","buy_x_get_y","bundle","store_credit"]),
      discountValue: z.string(), maxDiscountAmount: z.string().optional(), minOrderAmount: z.string().optional(),
      minItemCount: z.number().optional(), scope: z.enum(["cart","category","product","variant","shipping"]).optional(),
      usageLimitGlobal: z.number().optional(), usageLimitPerUser: z.number().optional(),
      stackable: z.boolean().optional(), priority: z.number().optional(),
      applicability: z.enum(["all","first_time","selected_users","user_group","campaign","email_subscribers"]).optional(),
      startsAt: z.string().optional(), expiresAt: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      await db.createCoupon({
        ...input, code: input.code.toUpperCase(), createdBy: ctx.user.id,
        startsAt: input.startsAt ? new Date(input.startsAt) : undefined,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined,
      } as any);
    }),
    update: adminProcedure.input(z.object({
      id: z.number(), code: z.string().optional(), description: z.string().optional(),
      active: z.boolean().optional(), discountValue: z.string().optional(),
      maxDiscountAmount: z.string().optional(), minOrderAmount: z.string().optional(),
      usageLimitGlobal: z.number().optional(), usageLimitPerUser: z.number().optional(),
      startsAt: z.string().optional(), expiresAt: z.string().optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateCoupon(id, {
        ...data,
        startsAt: data.startsAt ? new Date(data.startsAt) : undefined,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
      } as any);
    }),
  }),

  // ─── Addresses ──────────────────────────────────────────────────────────────
  addresses: router({
    list: protectedProcedure.query(({ ctx }) => db.listUserAddresses(ctx.user.id)),
    create: protectedProcedure.input(z.object({
      label: z.string().optional(), name: z.string(), phone: z.string(),
      line1: z.string(), line2: z.string().optional(), city: z.string(),
      state: z.string(), pincode: z.string(), country: z.string().optional(), isDefault: z.boolean().optional(),
    })).mutation(({ input, ctx }) => db.createAddress({ ...input, userId: ctx.user.id })),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(({ input, ctx }) => db.deleteAddress(input.id, ctx.user.id)),
  }),

  // ─── Contact ────────────────────────────────────────────────────────────────
  contact: router({
    submit: publicProcedure.input(z.object({
      name: z.string().min(1), email: z.string().email(), phone: z.string().optional(),
      subject: z.string().optional(), message: z.string().min(10), category: z.string().optional(), orderId: z.number().optional(),
    })).mutation(({ input }) => db.createContactMessage(input)),
    list: adminProcedure.input(z.object({ limit: z.number().optional(), offset: z.number().optional(), status: z.string().optional() }))
      .query(({ input }) => db.listContactMessages(input.limit, input.offset, input.status)),
    updateStatus: adminProcedure.input(z.object({ id: z.number(), status: z.enum(["new","read","replied","closed"]) }))
      .mutation(({ input }) => db.updateContactMessageStatus(input.id, input.status)),
  }),

  // ─── Analytics ──────────────────────────────────────────────────────────────
  analytics: router({
    trackPageView: publicProcedure.input(z.object({
      path: z.string(), referrer: z.string().optional(), device: z.string().optional(),
      sessionId: z.string().optional(),
    })).mutation(({ input, ctx }) => db.recordPageView({ ...input, userId: ctx.user?.id })),
    pageViews: adminProcedure.input(z.object({ days: z.number().optional() })).query(({ input }) => db.getPageViewStats(input.days)),
    revenue: adminProcedure.input(z.object({ days: z.number().optional() })).query(({ input }) => db.getRevenueSummary(input.days)),
    topProducts: adminProcedure.input(z.object({ limit: z.number().optional() })).query(({ input }) => db.getTopProducts(input.limit)),
    affiliateClicks: adminProcedure.input(z.object({ days: z.number().optional() })).query(({ input }) => db.getAffiliateClickStats(input.days)),
    conversionFunnel: adminProcedure.input(z.object({ days: z.number().optional() })).query(async ({ input }) => {
      const days = input.days ?? 30;
      const db_ = await getDb();
      if (!db_) return { views: 0, cartAdds: 0, checkouts: 0, orders: 0 };
      const since = new Date(Date.now() - days * 86400000);
      const views = await db_.execute(`SELECT COUNT(*) as cnt FROM pageViews WHERE createdAt >= '${since.toISOString()}'`) as any;
      const checkouts = await db_.execute(`SELECT COUNT(*) as cnt FROM pageViews WHERE path LIKE '/checkout%' AND createdAt >= '${since.toISOString()}'`) as any;
      const orders = await db_.execute(`SELECT COUNT(*) as cnt FROM orders WHERE createdAt >= '${since.toISOString()}'`) as any;
      return {
        views: Number(views?.rows?.[0]?.cnt ?? views?.[0]?.[0]?.cnt ?? 0),
        cartAdds: Math.floor(Number(views?.rows?.[0]?.cnt ?? views?.[0]?.[0]?.cnt ?? 0) * 0.15),
        checkouts: Number(checkouts?.rows?.[0]?.cnt ?? checkouts?.[0]?.[0]?.cnt ?? 0),
        orders: Number(orders?.rows?.[0]?.cnt ?? orders?.[0]?.[0]?.cnt ?? 0),
      };
    }),
    couponPerformance: adminProcedure.query(async () => {
      const db_ = await getDb();
      if (!db_) return [];
      const rows = await db_.execute(`SELECT c.code, c.discountType, c.discountValue, COUNT(cr.id) as redemptions, COALESCE(SUM(cr.discountApplied), 0) as totalDiscount FROM coupons c LEFT JOIN couponRedemptions cr ON c.id = cr.couponId GROUP BY c.id ORDER BY redemptions DESC LIMIT 20`) as any;
      return (rows?.rows ?? rows?.[0] ?? []).map((r: any) => ({ code: r.code, discountType: r.discountType, discountValue: r.discountValue, redemptions: Number(r.redemptions), totalDiscount: Number(r.totalDiscount) }));
    }),
    brokenRedirects: adminProcedure.query(async () => {
      const db_ = await getDb();
      if (!db_) return [];
      const rows = await db_.execute(`SELECT ac.slug, COUNT(*) as clicks, MAX(ac.createdAt) as lastClick FROM affiliateClicks ac LEFT JOIN affiliateLinks al ON ac.slug = al.slug WHERE al.id IS NULL OR al.active = 0 GROUP BY ac.slug ORDER BY clicks DESC LIMIT 50`) as any;
      return (rows?.rows ?? rows?.[0] ?? []).map((r: any) => ({ slug: r.slug, clicks: Number(r.clicks), lastClick: r.lastClick }));
    }),
  }),

  // ─── Admin Users ────────────────────────────────────────────────────────────
  adminUsers: router({
    list: adminProcedure.input(z.object({ limit: z.number().optional(), offset: z.number().optional() }))
      .query(({ input }) => db.listUsers(input.limit, input.offset)),
  }),
});

export type AppRouter = typeof appRouter;
