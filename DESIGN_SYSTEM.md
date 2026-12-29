# Olivia (أوليفيا) Design System Rules

## 1. Token Definitions

Tokens are defined as CSS custom properties in `src/index.css` (`:root`) and used consistently across Tailwind CSS v4 utility classes.

```css
:root {
  --olivia-ivory: #FCF9F2;     /* Primary warm beeswax light background */
  --olivia-linen: #F4ECDD;     /* Soft cream alternating sections */
  --olivia-amber: #C98A1A;     /* Raw honey amber primary accent */
  --olivia-caramel: #9E650D;   /* Deep manuka hover & emphasis */
  --olivia-espresso: #241A12;  /* Walnut espresso primary ink */
  --olivia-cocoa: #6B5848;     /* Muted cocoa secondary copy */
  --olivia-olive: #4F6346;     /* Olive sage botanical accent */
}
```

### Typography Rules
- **Arabic (`html[dir="rtl"]`)**: Headings (`h1–h3`, `.font-display`) use `Alexandria`; body UI uses `IBM Plex Sans Arabic`.
- **English (`html[dir="ltr"]`)**: Headings (`h1–h3`, `.font-display`) use `Cormorant Garamond`; body UI uses `DM Sans`.

### Payment Badge Color Isolation
- Preserve external payment brand colors exclusively on checkout method badges:
  - Vodafone Cash: `#E60000`
  - InstaPay: `#5F259F`
  - Bank Transfer (Local / IBAN SWIFT): `#1D4ED8`
  - Cash on Delivery: `#4F6346`

## 2. Component Library & Architecture

- `src/components/brand/BrandLogo.tsx` — Geometric `O` monogram fused with a honeycomb cell and olive leaf accent, plus 5-click secret admin gateway trigger.
- `src/components/animations/` — GPU-accelerated (`transform`/`opacity`) motion components honoring `prefers-reduced-motion`:
  - `AmbientBackground.tsx` (honeycomb lattice + Canvas golden pollen motes)
  - `HoneyDripReveal.tsx` (top hero viscous honey drip SVG)
  - `CursorAmbientGlow.tsx` (desktop fine-pointer radial amber glow)
  - `ScrollReveal.tsx` (Framer Motion viewport reveals)
- `src/components/storefront/` — `Header.tsx`, `PromoTicker.tsx`, `BestSellersStrip.tsx`, `ProductCard.tsx` (`.olivia-card-sheen`), `ProductDetailContent.tsx`, `ProductQuickModal.tsx`, `CartDrawer.tsx`, `AuthModal.tsx`, `QRKeepsakeModal.tsx`, `Footer.tsx`.
- `src/components/admin/` — Modular dashboard panels (`AdminOverviewTab.tsx`, `AdminOrdersTab.tsx`, `AdminCatalogTab.tsx`, `AdminDiscountsTab.tsx`, `AdminCustomersTab.tsx`, `AdminSettingsTab.tsx`).

## 3. Frameworks & Styling

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), Framer Motion v12, Lucide React, React Router v7, `qrcode`.
- **RTL/LTR Layout**: Uses logical Tailwind classes (`start-*`, `end-*`, `ps-*`, `pe-*`, `ms-*`, `text-start`, `text-end`) so Arabic RTL and English LTR flip automatically without layout breakage.

## 4. Asset & Media Storage

- **Public Vector**: `public/favicon.svg` matches `BrandLogo.tsx`.
- **Uploaded Media**: Stored exclusively in **MongoDB GridFS** (`olivia_uploads` bucket via `server/src/services/gridfs.ts`) and served at `/api/files/:id`.
- **QR Keepsake Cards**: Rendered dynamically client-side to PNG via `src/utils/qrCardCanvas.ts`.
