# Gilahri E-Commerce Platform — Project TODO

## Phase 0 — Project Setup
- [x] Design system: color palette, typography, spacing tokens in index.css
- [x] Google Fonts integration (Geist + Inter)
- [x] Global CSS animations and motion utilities (framer-motion, keyframes)
- [x] Base App.tsx routing structure (public + admin + account routes)
- [x] StorefrontNav and StorefrontFooter components
- [x] Mobile-first responsive layout wrapper

## Phase 1 — Foundation (DB Schema + Auth + Shell)
- [x] DB schema: users, siteSettings, auditLogs tables
- [x] DB schema: pages, sections, navLinks tables
- [x] DB schema: products, categories, productVariants tables
- [x] DB schema: affiliateLinks, affiliateClicks tables
- [x] DB schema: carts, cartItems, orders, orderItems tables
- [x] DB schema: payments, coupons, couponRedemptions tables
- [x] DB schema: contactMessages, addresses tables
- [x] DB schema: pageViews tables
- [x] All 21 tables migrated to TiDB via webdev_execute_sql
- [x] tRPC: auth.me, auth.logout procedures
- [x] tRPC: siteSettings get/set/setBulk procedures (admin)
- [x] Admin route guard (adminProcedure middleware)
- [x] CartContext for global cart state
- [x] PageLoader Suspense fallback
- [x] 36 unit tests passing (auth, categories, products, affiliate, coupons, settings, contact, pages, analytics, auditLogs)
- [x] Git commit: Phase 1 — Foundation

## Phase 2 — CMS / Page Builder
- [x] tRPC: pages.list, pages.getBySlug, pages.getById, pages.create, pages.update, pages.delete
- [x] tRPC: pages.publish, pages.unpublish, pages.archive
- [x] tRPC: auditLogs.list procedure
- [x] Admin: Pages list view with status badges and publish action
- [x] Admin: Page create/edit form (slug, title, SEO, visibility)
- [x] Admin: Audit log viewer
- [x] Admin: Navigation management (nav links CRUD)
- [x] Admin: Section builder (add/reorder/remove sections per page)
- [x] Git commit: Phase 2 — CMS/Page Builder

## Phase 3 — Affiliate Engine
- [x] tRPC: affiliate.list, affiliate.listPublic, affiliate.getBySlug, affiliate.create, affiliate.update, affiliate.delete
- [x] tRPC: affiliate.redirect (public — records click, returns redirect URL)
- [x] Domain allowlist enforcement (ALLOWED_DOMAINS constant)
- [x] UTM tag auto-append support
- [x] Fallback page for inactive/missing slugs (AffiliateRedirect page)
- [x] Public route: /go/:slug — redirect handler
- [x] Admin: Affiliate links management page (AdminAffiliate)
- [x] Git commit: Phase 3 — Affiliate Engine

## Phase 4 — Product Catalog
- [x] tRPC: categories.list, categories.create, categories.update, categories.delete
- [x] tRPC: products.list, products.getBySlug, products.getById, products.create, products.update, products.delete
- [x] tRPC: productVariants.list, productVariants.create, productVariants.update, productVariants.delete
- [x] Product modes: direct-sale vs affiliate
- [x] Admin: Categories management page
- [x] Admin: Products list with CRUD and variant management
- [x] Public: ProductList page with search and filters
- [x] Public: ProductDetail page with variant selector and add-to-cart
- [x] Git commit: Phase 4 — Product Catalog

## Phase 5 — Animated Storefront UI
- [x] Animated hero banner with CTA buttons
- [x] Product grid section with card animations
- [x] Testimonials section
- [x] FAQ accordion with motion
- [x] Newsletter signup section
- [x] Features/benefits section
- [x] DynamicPage for CMS-driven pages
- [x] AffiliateRedirect page (/go/:slug)
- [x] Scroll-triggered entrance animations (Framer Motion)
- [x] Announcement bar component (reads from settings, dismissible)
- [x] Video grid section (YouTube embed with lazy load)
- [x] Git commit: Phase 5 — Animated Storefront UI

## Phase 6 — E-Commerce MVP (Cart + Checkout + Payments)
- [x] tRPC: cart.get, cart.addItem, cart.updateItem, cart.removeItem, cart.clear
- [x] tRPC: cart.validateCoupon (server-side coupon validation)
- [x] tRPC: orders.create (server-side total calculation)
- [x] tRPC: orders.get, orders.list, orders.listByUser
- [x] CartPage with quantity management
- [x] CheckoutPage with address form and payment selection
- [x] OrderConfirmation page
- [x] Payment gateway integration (Razorpay webhook handler — server/payments.ts)
- [x] Order confirmation email notification (via notifyOwner on payment.captured webhook)
- [x] Git commit: Phase 6 — E-Commerce MVP

## Phase 7 — Operations (Order Management + Coupons + Customer Accounts)
- [x] tRPC: admin.orders.list, admin.orders.updateStatus, admin.orders.get
- [x] tRPC: coupons.list, coupons.create, coupons.update
- [x] tRPC: contactMessages.list, contactMessages.submit, contactMessages.updateStatus
- [x] Admin: Order management page with status workflow
- [x] Admin: Coupon management page
- [x] Admin: Contact messages queue
- [x] Customer: AccountOrders, AccountProfile, AccountAddresses pages
- [x] Git commit: Phase 7 — Operations

## Phase 8 — Analytics Dashboard
- [x] tRPC: analytics.trackPageView, analytics.pageViews
- [x] tRPC: analytics.affiliateClicks
- [x] Admin: Analytics dashboard with charts (Recharts)
- [x] tRPC: analytics.conversionFunnel, analytics.topProducts, analytics.revenue
- [x] tRPC: analytics.couponPerformance, analytics.brokenRedirects
- [x] Git commit: Phase 8 — Analytics Dashboard

## Phase 9 — Firebase Deployment + Security + Finalization
- [x] Firebase deployment configuration (firebase.json, .firebaserc)
- [x] Firestore security rules document (firestore.rules)
- [x] Environment variable documentation (DEPLOYMENT.md)
- [x] README with deployment instructions (DEPLOYMENT.md)
- [x] Final end-to-end test pass (36/36 tests passing, 0 TypeScript errors)
- [x] Git commit: Phase 9 — Deployment Ready
