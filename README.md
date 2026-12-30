# Olivia Store — Full-Stack E-Commerce Platform

Bilingual (**Arabic RTL / English LTR**) full-stack e-commerce storefront and store management dashboard built for **Olivia Store** — a specialty shop offering raw honey, bee derivatives, roasted nuts, and artisanal olive oil.

**Live Storefront:** [olivia-store-snowy.vercel.app](https://olivia-store-snowy.vercel.app)

---

## Key Features

### Storefront & Customer Experience
- **Bilingual UI with Automatic RTL / LTR Switching:** Full Arabic (`Alexandria` / `IBM Plex Sans Arabic`) and English (`Cormorant Garamond` / `DM Sans`) interface persisted across sessions.
- **Multi-Currency Pricing (`EGP` / `USD`):** Live conversion across product variants, cart totals, discounts, shipping rates, and checkout payment rules.
- **Currency-Aware Payment Methods:**
  - **EGP orders:** Vodafone Cash, InstaPay, mobile wallets (Orange / Etisalat / WE), local bank transfer, and Cash on Delivery.
  - **USD orders:** International bank transfer (`IBAN` / `SWIFT`) with receipt image upload.
- **Product Discovery & Variants:** Category filtering, live search, price sorting, stock filtering, animated best-sellers showcase strip, weight/size variants with per-variant inventory, and admin-defined custom checkout fields.
- **Customer Accounts & Order Tracking:** Cookie-based JWT authentication with strict server-side order ownership isolation (`userId` scoped) and a 4-stage visual order progress timeline.

### Store Admin Dashboard
- **Configurable Hidden Route:** Mounted exclusively at an environment-configured route (`ADMIN_PATH` / `VITE_ADMIN_PATH`), hidden from public navigation.
- **Overview & Revenue Telemetry:** Order volume, pending verification alerts, 6-month revenue breakdown, customer savings, and CSV export (`Export CSV`).
- **Order Operations:** Express-delivery priority sorting, payment receipt verification (served from MongoDB GridFS), ETA assignment, status updates, order deletion, and 1-click pre-filled WhatsApp customer dispatch.
- **Catalog & Promotions Manager:** Full CRUD for products, categories, stock variants, dynamic custom fields, storewide/category/product discounts, coupon codes, and live storefront promo ticker control.
- **Real-Time Telegram Alerts:** Instant bot notifications sent to the store owner on every incoming order, with built-in chat ID detection and live test messaging from settings.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, Framer Motion, React Router v7, Lucide React |
| **Backend** | Node.js, Express, TypeScript, Mongoose, Zod, Multer |
| **Database & Storage** | MongoDB Atlas, MongoDB GridFS (`olivia_uploads` bucket for product photos & payment receipts) |
| **Security** | `helmet`, `cors`, `express-rate-limit`, `bcryptjs`, HttpOnly `jsonwebtoken` cookies |
| **Deployment** | Vercel (Static SPA + Serverless Express adapter in `api/index.mjs`) |

---

## Project Structure

```text
├── api/
│   └── index.mjs                 # Vercel serverless entry wrapping the Express app
├── public/
│   └── favicon.svg               # Brand vector icon
├── server/
│   └── src/
│       ├── config/env.ts         # Environment variable validation
│       ├── middleware/           # Auth guards (customer/admin JWT) & Multer upload limits
│       ├── models/               # Mongoose schemas (User, Category, Product, Order, Discount, Settings)
│       ├── routes/               # REST API routes (/auth, /products, /categories, /orders, /discounts, /files, /admin, /settings)
│       ├── scripts/              # Non-destructive database seed scripts
│       └── services/             # GridFS storage, pricing engine, Telegram & WhatsApp helpers
├── src/
│   ├── components/
│   │   ├── admin/                # Modular admin tabs (Overview, Orders, Catalog, Discounts, Customers, Settings)
│   │   ├── animations/           # Reduced-motion-aware Canvas & Framer Motion components
│   │   ├── brand/                # Vector BrandLogo component
│   │   └── storefront/           # Header, Footer, CartDrawer, AuthModal, ProductCard, PromoTicker, etc.
│   ├── context/AppContext.tsx    # Global auth, cart, catalog, currency, and language state
│   ├── i18n/translations.ts      # Complete AR / EN dictionaries
│   ├── pages/                    # Route pages (Home, Shop, Product, Cart, Checkout, TrackOrder, Policies, Admin)
│   ├── services/api.ts           # Typed fetch wrapper with credential cookies
│   └── utils/                    # Currency formatter, governorates list, CSV exporter
├── DESIGN_SYSTEM.md              # Brand palette, typography, and component tokens
└── vercel.json                   # Vercel build & /api/* rewrite configuration
```

---

## Getting Started Locally

### Prerequisites
- Node.js 20+
- A MongoDB connection string (MongoDB Atlas or local `mongod`)

### 1. Install Dependencies

```bash
npm install
npm install --prefix server
```

### 2. Configure Environment Variables

Copy the example environment files and fill in your values:

```bash
cp .env.example .env
cp server/.env.example server/.env
```

Frontend (`.env`):
- `VITE_API_URL` — API base path (defaults to `/api`)
- `VITE_ADMIN_PATH` — Custom admin dashboard route path

Backend (`server/.env`):
- `PORT` — API server port (default `5000`)
- `MONGO_URI` — MongoDB Atlas or local connection URI
- `JWT_SECRET` — Strong random string for signing auth cookies
- `ADMIN_PATH` — Matching hidden admin identifier
- `CLIENT_ORIGIN` — Allowed CORS origin (`http://localhost:5173` locally)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — Initial store owner credentials for seeding
- `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` — Optional Telegram order alerts

### 3. Seed Initial Catalog & Settings (Optional)

Creates initial categories, sample catalog items, default store settings, and the admin account without overwriting existing records:

```bash
npm run seed
```

### 4. Run in Development

Start the backend API server and the Vite frontend dev server in two terminals:

```bash
# Terminal 1 — Backend API
npm run dev --prefix server

# Terminal 2 — Frontend Storefront
npm run dev
```

### 5. Build for Production

```bash
npm run typecheck
npm run build
npm run build --prefix server
```

---

## Deployment

The project is pre-configured for **Vercel** via `vercel.json`:
- Frontend builds to `dist/` via Vite.
- All `/api/*` requests rewrite to `api/index.mjs`, which boots the compiled Express server on demand and reuses pooled MongoDB connections across warm serverless invocations.
