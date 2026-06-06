# Gilahri E-Commerce Platform — Deployment Guide

## Architecture Overview

This platform uses a **hybrid deployment model**:

| Layer | Technology | Hosting |
|---|---|---|
| Frontend (React SPA) | Vite + React 19 | Firebase Hosting |
| Backend API | Express + tRPC | Firebase Cloud Functions (or Cloud Run) |
| Primary Database | MySQL / TiDB | PlanetScale / TiDB Cloud (free tier) |
| Real-time / Cache | Firestore | Firebase Firestore |
| File Storage | S3-compatible | Manus Storage / Cloudflare R2 |
| Auth | Manus OAuth | Manus Platform |

---

## Firebase Free Tier (Spark Plan) Limits

| Resource | Free Limit | Notes |
|---|---|---|
| Hosting bandwidth | 10 GB/month | Sufficient for ~50k visits/month |
| Hosting storage | 1 GB | Static assets only (JS/CSS/HTML) |
| Cloud Functions invocations | 2M/month | Each API call = 1 invocation |
| Firestore reads | 50k/day | Used for real-time features only |
| Firestore writes | 20k/day | Analytics events + cache updates |

**Recommendation:** Keep images on CDN (Cloudflare R2 / Cloudinary free tier). Do not store images in Firebase Storage.

---

## Prerequisites

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize project (if not already done)
firebase init
```

---

## Environment Variables

Create a `.env.production` file (never commit this):

```env
# Database
DATABASE_URL=mysql://user:pass@host:port/dbname

# Auth
JWT_SECRET=your-jwt-secret-here
VITE_APP_ID=your-manus-app-id

# Payment Gateway (Razorpay)
RAZORPAY_KEY_ID=rzp_live_xxxx
RAZORPAY_KEY_SECRET=your-razorpay-secret
RAZORPAY_WEBHOOK_SECRET=your-webhook-secret

# App
VITE_APP_TITLE=Gilahri
VITE_APP_LOGO=https://your-cdn.com/logo.png
```

---

## Build & Deploy Steps

### Step 1 — Build the Frontend

```bash
cd gilahri-ecom-app
pnpm install
pnpm build
```

This generates the `dist/` folder with the optimized React SPA.

### Step 2 — Deploy to Firebase Hosting

```bash
firebase deploy --only hosting
```

### Step 3 — Deploy Cloud Functions (API)

The Express server is wrapped as a Firebase Cloud Function:

```bash
firebase deploy --only functions
```

### Step 4 — Deploy Firestore Rules

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

### Step 5 — Full Deploy

```bash
firebase deploy
```

---

## Database Setup (TiDB Cloud Free Tier)

1. Create a free cluster at [tidbcloud.com](https://tidbcloud.com)
2. Get the connection string from the dashboard
3. Run migrations:

```bash
export DATABASE_URL="mysql://user:pass@host:4000/gilahri"
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
```

---

## Payment Gateway Setup (Razorpay)

1. Create a Razorpay account at [razorpay.com](https://razorpay.com)
2. Get API keys from Dashboard → Settings → API Keys
3. Set up webhook:
   - URL: `https://your-app.web.app/api/payments/webhook`
   - Events: `payment.captured`, `payment.failed`, `order.paid`
4. Copy the webhook secret to `RAZORPAY_WEBHOOK_SECRET`

---

## Admin Setup

After first deployment, promote yourself to admin:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

Or use the Manus Database UI → run the SQL above.

---

## Custom Domain

1. Go to Firebase Console → Hosting → Add custom domain
2. Add DNS records as instructed (CNAME or A record)
3. SSL certificate is automatically provisioned

---

## Performance Checklist

- [ ] Enable Gzip compression (handled by Firebase Hosting automatically)
- [ ] All product images served from CDN (not Firebase Storage)
- [ ] Lazy loading enabled for all page components (already configured in App.tsx)
- [ ] Announcement bar reads from settings cache (not per-request DB query)
- [ ] Analytics events batched (not per-event writes)

---

## Monitoring

Firebase Console provides:
- **Hosting**: Bandwidth usage, request counts
- **Functions**: Invocation counts, error rates, latency
- **Firestore**: Read/write counts, storage size

For application-level analytics, use the built-in Admin Analytics dashboard at `/admin/analytics`.
