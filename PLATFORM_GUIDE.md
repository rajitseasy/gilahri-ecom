# Gilahri E-Commerce Platform — Complete Guide

**Version:** 1.0.0 | **Branch:** `develop` | **Stack:** React 19 + TypeScript + Express + tRPC + TiDB (MySQL)

---

## Table of Contents

1. [What Was Built — Feature Coverage](#1-what-was-built)
2. [Repository Structure & Git Branch](#2-repository-structure--git-branch)
3. [How to Access the Admin Panel](#3-how-to-access-the-admin-panel)
4. [Affiliate Redirect Links — Where & How](#4-affiliate-redirect-links)
5. [Test Coverage (Unit + UI)](#5-test-coverage)
6. [Dummy Data Seeded](#6-dummy-data-seeded)
7. [E-Commerce Due Diligence Checklist](#7-e-commerce-due-diligence)
8. [Deployment Guide (Firebase / Manus)](#8-deployment-guide)
9. [Environment Variables Reference](#9-environment-variables)
10. [All Application Routes](#10-all-application-routes)

---

## 1. What Was Built

The platform covers every requirement from the specification document across 9 development phases:

| Phase | Feature Area | Status |
|---|---|---|
| 1 | Foundation: 21-table DB schema, tRPC routers, auth, CartContext | ✅ Complete |
| 2 | CMS/Page Builder: pages CRUD, SectionBuilder (10 types), nav, audit logs | ✅ Complete |
| 3 | Affiliate Engine: branded slugs `/go/:slug`, click tracking, UTM, domain allowlist | ✅ Complete |
| 4 | Product Catalog: direct-sale + affiliate products, variants, CDN images, SEO | ✅ Complete |
| 5 | Storefront UI: Framer Motion hero, product grid, VideoGrid, testimonials, FAQ | ✅ Complete |
| 6 | E-Commerce MVP: cart, checkout, server-side totals, Razorpay webhook | ✅ Complete |
| 7 | Operations: order lifecycle, coupon engine, customer account pages, support form | ✅ Complete |
| 8 | Analytics: revenue chart, page views, affiliate clicks, funnel, coupon performance | ✅ Complete |
| 9 | Deployment: `firebase.json`, `.firebaserc`, `firestore.rules`, `DEPLOYMENT.md` | ✅ Complete |

### Key Technical Highlights

- **Server-side order total calculation** — cart totals and coupon discounts are always computed on the server, never trusted from the client.
- **Razorpay webhook verification** — payment confirmation uses HMAC-SHA256 signature verification at `POST /api/payments/webhook`.
- **Affiliate domain allowlist** — the server validates every affiliate target URL against an allowlist of trusted domains (Amazon, Flipkart, Myntra, Nykaa, etc.) before redirecting.
- **Admin role guard** — all `/admin/*` routes are protected by `AdminGuard`, which checks `user.role === "admin"` from the server session. Non-admins see an "Access Denied" screen.
- **Security headers** — `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and HSTS (production only) are set on every response.
- **SEO** — Open Graph, Twitter Card, canonical URL, robots meta, and `robots.txt` are all configured.

---

## 2. Repository Structure & Git Branch

### Repository
- **GitHub URL:** `https://github.com/rajitseasy/gilahri-ecom`
- **Branch:** `develop`
- **Commits on develop:**
  - `feat: Phase 1-8 — Full e-commerce platform foundation`
  - `feat: Phase 9 — SectionBuilder, VideoGrid, Razorpay webhook, analytics`
  - `feat: Final — AdminGuard, UI tests, seed data, security headers, docs`

### Project Directory Layout

```
gilahri-ecom-app/
├── client/
│   ├── public/                  ← robots.txt, favicon
│   └── src/
│       ├── components/
│       │   ├── AdminGuard.tsx   ← Auth guard for all admin routes
│       │   ├── AdminLayout.tsx  ← Admin sidebar layout
│       │   ├── AnnouncementBar.tsx
│       │   ├── SectionBuilder.tsx
│       │   ├── StorefrontNav.tsx
│       │   ├── StorefrontFooter.tsx
│       │   └── VideoGrid.tsx
│       ├── contexts/
│       │   └── CartContext.tsx  ← Session ID + cart count
│       ├── pages/
│       │   ├── Home.tsx         ← Animated storefront landing
│       │   ├── ProductList.tsx
│       │   ├── ProductDetail.tsx
│       │   ├── CartPage.tsx
│       │   ├── CheckoutPage.tsx
│       │   ├── OrderConfirmation.tsx
│       │   ├── DynamicPage.tsx  ← CMS-driven pages
│       │   ├── AffiliateRedirect.tsx
│       │   ├── admin/           ← All admin pages
│       │   └── account/         ← Customer account pages
│       └── ui.test.tsx          ← 29 UI tests
├── server/
│   ├── routers.ts               ← All tRPC procedures
│   ├── db.ts                    ← All DB query helpers
│   ├── payments.ts              ← Razorpay webhook handler
│   ├── platform.test.ts         ← 36 server unit tests
│   └── _core/
│       └── index.ts             ← Express server + security headers
├── drizzle/
│   └── schema.ts                ← 21-table database schema
├── scripts/
│   └── seed.mjs                 ← Demo data seed script
├── firebase.json                ← Firebase Hosting config
├── firestore.rules              ← Firestore security rules
├── DEPLOYMENT.md                ← Step-by-step Firebase deploy guide
└── PLATFORM_GUIDE.md            ← This file
```

### To Push to GitHub (once GitHub connector is linked in Manus)

```bash
cd /home/ubuntu/gilahri-ecom
git push origin develop
```

---

## 3. How to Access the Admin Panel

### Step 1 — Sign In
Navigate to the storefront and click **"Sign In"** in the top navigation. This redirects to Manus OAuth. After signing in, you are redirected back to the storefront.

### Step 2 — Promote Your Account to Admin
After your first sign-in, your account exists in the database with `role = "user"`. To become an admin, run this SQL once via the Manus **Database panel** (Management UI → Database):

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

Replace `your-email@example.com` with the email you used to sign in.

### Step 3 — Access the Admin Panel
Navigate to `/admin` or click the **Admin** link that appears in the navigation for admin users. You will see the full admin dashboard.

### Admin Panel Sections

| Section | URL | What You Can Do |
|---|---|---|
| Dashboard | `/admin` | KPIs, recent orders, revenue overview |
| Products | `/admin/products` | Add/edit/delete products, manage variants, set CDN images |
| Categories | `/admin/categories` | Create product categories with icons |
| Orders | `/admin/orders` | View all orders, update status (pending→paid→shipped→delivered) |
| Affiliate Links | `/admin/affiliate` | **Create branded redirect slugs** (see Section 4) |
| Coupons | `/admin/coupons` | Create discount codes, set limits, expiry, min order |
| Pages | `/admin/pages` | CMS: create/edit/publish pages, manage sections |
| Analytics | `/admin/analytics` | Revenue charts, page views, affiliate clicks, funnel |
| Messages | `/admin/messages` | Customer support messages from the contact form |
| Audit Logs | `/admin/audit-logs` | Every admin action is logged here |
| Settings | `/admin/settings` | Site name, announcement bar, currency, support email |

---

## 4. Affiliate Redirect Links

This is a core feature of the platform. The affiliate engine allows you to create **stable, branded short URLs** that redirect to any affiliate product on Amazon, Flipkart, Nykaa, etc.

### How It Works

1. You create a redirect link in the admin panel with a **slug** (e.g., `iphone-15-pro`).
2. The platform creates a branded URL: `https://yourdomain.com/go/iphone-15-pro`
3. When a visitor clicks that URL, the server:
   - Records the click (timestamp, IP, user agent, UTM params)
   - Validates the target URL against the domain allowlist
   - Redirects the visitor to the actual affiliate URL (e.g., Amazon with your affiliate tag)
4. You can **change the target URL at any time** without changing the slug — the branded URL stays stable.

### Creating an Affiliate Link (Admin Panel)

1. Go to `/admin/affiliate`
2. Click **"New Link"**
3. Fill in:
   - **Slug** — the branded path, e.g., `iphone-15-pro` → creates `/go/iphone-15-pro`
   - **Target URL** — the full affiliate URL, e.g., `https://www.amazon.in/dp/B0CHX2FMGQ?tag=youraffid-21`
   - **Title** — internal label for your reference
   - **Campaign** — optional campaign name for grouping in analytics
   - **Status** — Active or Inactive
4. Click **Save**

### Allowed Domains (Allowlist)

For security, only URLs from these domains are permitted as redirect targets:

| Domain | Platform |
|---|---|
| `amazon.in`, `amazon.com` | Amazon India & Global |
| `flipkart.com` | Flipkart |
| `myntra.com` | Myntra |
| `meesho.com` | Meesho |
| `nykaa.com` | Nykaa |
| `ajio.com` | AJIO |
| `snapdeal.com` | Snapdeal |
| `tatacliq.com` | Tata CLiQ |
| `jiomart.com` | JioMart |

To add more domains, update the `ALLOWED_AFFILIATE_DOMAINS` array in `server/routers.ts`.

### UTM Tag Support

The redirect engine automatically appends UTM parameters when present. You can track campaigns in Google Analytics by adding UTM tags to your branded URL:

```
/go/iphone-15-pro?utm_source=instagram&utm_medium=story&utm_campaign=launch
```

### Viewing Click Analytics

Go to `/admin/analytics` → **Affiliate Clicks** tab to see:
- Total clicks per link
- Click trend over time
- Top performing links
- Broken redirect monitoring (links with 0 clicks in 30 days)

---

## 5. Test Coverage

### Running Tests

```bash
cd /home/ubuntu/gilahri-ecom-app
pnpm test
```

### Test Summary

| Test File | Type | Tests | Coverage |
|---|---|---|---|
| `server/auth.logout.test.ts` | Unit | 1 | OAuth logout, cookie clearing |
| `server/platform.test.ts` | Unit | 35 | Products, orders, coupons, affiliate, analytics, pages, settings |
| `client/src/ui.test.tsx` | UI (jsdom) | 29 | AdminGuard (4), CartContext (3), AnnouncementBar (3), Affiliate URL safety (7), Coupon logic (6), SEO utils (2), Order numbers (3) |
| **Total** | | **65** | |

### UI Test Highlights

The UI tests (`client/src/ui.test.tsx`) cover:

- **AdminGuard** — loading state, unauthenticated redirect, non-admin forbidden screen, admin access granted
- **CartContext** — sessionId persistence in localStorage, cartCount state management
- **AnnouncementBar** — renders when active, hides when inactive, handles empty settings
- **Affiliate URL Safety** — domain allowlist validation, XSS prevention (javascript: and data: URIs blocked)
- **Coupon Discount Logic** — percentage, fixed, free_shipping calculations with edge cases
- **SEO Utilities** — meta description truncation, slug generation

---

## 6. Dummy Data Seeded

Run `node scripts/seed.mjs` to populate the database with demo data. The following was already seeded:

### Categories (6)
Electronics, Fashion, Home & Living, Beauty, Sports, Books

### Products (9)

| Product | Type | Price | Category |
|---|---|---|---|
| Wireless Earbuds Pro X1 | Direct Sale | ₹1,299 | Electronics |
| Smart Watch Series 5 | Direct Sale | ₹2,499 | Electronics |
| Cotton Oversized T-Shirt | Direct Sale | ₹599 | Fashion |
| Premium Yoga Mat | Direct Sale | ₹899 | Sports |
| Vitamin C Face Serum | Direct Sale | ₹449 | Beauty |
| Minimalist Desk Lamp | Direct Sale | ₹1,199 | Home & Living |
| iPhone 15 Pro | Affiliate | — | Electronics |
| Samsung Galaxy Buds2 Pro | Affiliate | — | Electronics |
| Nike Air Max 270 | Affiliate | — | Fashion |

### Affiliate Redirect Links (6)

| Slug | Branded URL | Target |
|---|---|---|
| `iphone-15-pro` | `/go/iphone-15-pro` | Amazon India |
| `samsung-buds2-pro` | `/go/samsung-buds2-pro` | Amazon India |
| `nike-air-max` | `/go/nike-air-max` | Myntra |
| `yoga-mat-flipkart` | `/go/yoga-mat-flipkart` | Flipkart |
| `vitamin-c-serum` | `/go/vitamin-c-serum` | Nykaa |
| `deal-of-the-day` | `/go/deal-of-the-day` | Amazon India |

### Policy Pages (8)
Privacy Policy, Terms & Conditions, Shipping Policy, Return Policy, FAQ, About Us, Contact, Deals

### Coupon Code
`WELCOME20` — 20% off, max ₹500 discount, min order ₹499, 1 use per user

---

## 7. E-Commerce Due Diligence

### Security

| Item | Status | Notes |
|---|---|---|
| HTTPS enforced | ✅ | Via Manus hosting / Firebase Hosting |
| HSTS header | ✅ | Set in production via Express middleware |
| X-Frame-Options | ✅ | SAMEORIGIN — prevents clickjacking |
| X-Content-Type-Options | ✅ | nosniff |
| XSS Protection header | ✅ | `1; mode=block` |
| Referrer-Policy | ✅ | strict-origin-when-cross-origin |
| Permissions-Policy | ✅ | camera, mic, geolocation disabled |
| Server-side order totals | ✅ | Never trust client-side price |
| Payment webhook verification | ✅ | HMAC-SHA256 Razorpay signature check |
| Admin role guard | ✅ | Server-side role check on all admin procedures |
| Affiliate domain allowlist | ✅ | Only trusted domains allowed as redirect targets |
| SQL injection prevention | ✅ | Drizzle ORM with parameterized queries |

### SEO

| Item | Status |
|---|---|
| Meta description | ✅ |
| Open Graph tags | ✅ |
| Twitter Card | ✅ |
| Canonical URL | ✅ |
| robots.txt | ✅ (`/admin`, `/api`, `/account` disallowed) |
| Structured data (Product JSON-LD) | ⚠️ Recommended — add per product page |
| Sitemap.xml | ⚠️ Recommended — generate dynamically |

### Legal Pages (all seeded as CMS pages)

| Page | Slug | Status |
|---|---|---|
| Privacy Policy | `/pages/privacy-policy` | ✅ Seeded |
| Terms & Conditions | `/pages/terms` | ✅ Seeded |
| Shipping Policy | `/pages/shipping-policy` | ✅ Seeded |
| Return & Refund Policy | `/pages/return-policy` | ✅ Seeded |
| FAQ | `/pages/faq` | ✅ Seeded |
| About Us | `/pages/about` | ✅ Seeded |
| Contact | `/pages/contact` | ✅ Seeded |

> **Important:** The seeded policy pages contain placeholder content. Before going live, replace the content in the Admin Panel (Pages section) with your actual legal text. Consult a legal professional for Privacy Policy and Terms & Conditions.

### Performance

| Item | Status |
|---|---|
| Lazy loading for images | ✅ `loading="lazy"` on all product images |
| YouTube embed lazy load | ✅ VideoGrid uses intersection observer |
| Code splitting | ✅ React.lazy + Suspense on all routes |
| Google Fonts preconnect | ✅ |
| Framer Motion animations | ✅ Under 300ms, GPU-only (transform + opacity) |
| `prefers-reduced-motion` | ✅ Respected in CSS |

---

## 8. Deployment Guide

### Option A — Manus Hosting (Recommended, Zero Config)

1. Click the **Publish** button in the Manus Management UI (top-right).
2. Your app is live at `https://gilahri-ecom-app.manus.space` (or your custom domain).
3. To use a custom domain: Management UI → Settings → Domains.

### Option B — Firebase Hosting (Free Tier)

The project includes `firebase.json` and `.firebaserc` pre-configured.

```bash
# 1. Install Firebase CLI
npm install -g firebase-tools

# 2. Login
firebase login

# 3. Set your project ID in .firebaserc
# Edit .firebaserc and replace "gilahri-ecom" with your Firebase project ID

# 4. Build the frontend
cd /home/ubuntu/gilahri-ecom-app
pnpm build

# 5. Deploy frontend to Firebase Hosting
firebase deploy --only hosting

# 6. For the backend (Express server), deploy to Cloud Run or Firebase Functions
# See DEPLOYMENT.md for full backend deployment instructions
```

> **Note:** Firebase Hosting only serves static files. The Express backend (tRPC, auth, database) must be deployed separately to Cloud Run, Railway, or Render. See `DEPLOYMENT.md` for the full guide.

### Required Environment Variables for Production

```env
DATABASE_URL=          # TiDB/MySQL connection string
JWT_SECRET=            # Random 64-char secret for session cookies
RAZORPAY_KEY_ID=       # From Razorpay Dashboard
RAZORPAY_KEY_SECRET=   # From Razorpay Dashboard
RAZORPAY_WEBHOOK_SECRET= # From Razorpay webhook settings
```

Add these via Manus Management UI → Settings → Secrets.

---

## 9. Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | MySQL/TiDB connection string |
| `JWT_SECRET` | ✅ | Session cookie signing secret |
| `VITE_APP_ID` | ✅ | Manus OAuth application ID |
| `OAUTH_SERVER_URL` | ✅ | Manus OAuth backend URL |
| `VITE_OAUTH_PORTAL_URL` | ✅ | Manus login portal URL |
| `RAZORPAY_KEY_ID` | Payment | Razorpay API key (public) |
| `RAZORPAY_KEY_SECRET` | Payment | Razorpay API secret |
| `RAZORPAY_WEBHOOK_SECRET` | Payment | Razorpay webhook HMAC secret |
| `OWNER_OPEN_ID` | Auto | Owner's Manus OpenID (auto-promoted to admin) |
| `OWNER_NAME` | Auto | Owner's display name |

---

## 10. All Application Routes

### Public Storefront

| Route | Page | Description |
|---|---|---|
| `/` | Home | Animated hero, featured products, testimonials, FAQ |
| `/products` | Product List | Filterable product catalog |
| `/products/:slug` | Product Detail | Full product page with variants, add to cart |
| `/cart` | Cart | Cart items, coupon input, order summary |
| `/checkout` | Checkout | Address form, payment, order placement |
| `/order-confirmation/:id` | Order Confirmation | Post-purchase confirmation |
| `/go/:slug` | Affiliate Redirect | Branded affiliate redirect with click tracking |
| `/pages/:slug` | Dynamic Page | CMS-driven pages (privacy, terms, about, etc.) |

### Account (Authenticated Users)

| Route | Page |
|---|---|
| `/account/orders` | Order history |
| `/account/addresses` | Saved addresses |

### Admin Panel (Admin Role Required)

| Route | Page |
|---|---|
| `/admin` | Dashboard |
| `/admin/products` | Product management |
| `/admin/categories` | Category management |
| `/admin/orders` | Order management |
| `/admin/affiliate` | Affiliate redirect links |
| `/admin/coupons` | Coupon management |
| `/admin/pages` | CMS page builder |
| `/admin/analytics` | Analytics dashboard |
| `/admin/messages` | Customer messages |
| `/admin/audit-logs` | Audit trail |
| `/admin/settings` | Site configuration |

### API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/trpc/*` | GET/POST | All tRPC procedures |
| `/api/oauth/login` | GET | Initiate OAuth login |
| `/api/oauth/callback` | GET | OAuth callback (sets session cookie) |
| `/api/payments/webhook` | POST | Razorpay payment webhook |
| `/manus-storage/*` | GET | File storage proxy |

---

*Last updated: June 2026 | Maintained by the Gilahri development team*
