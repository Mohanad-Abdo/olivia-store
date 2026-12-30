# Olivia Store — Design System Notes

## Color Tokens

Defined in `src/index.css` under `:root` and applied via Tailwind CSS v4 utility classes:

```css
:root {
  --olivia-ivory: #FCF9F2;     /* Primary warm beeswax light background */
  --olivia-linen: #F4ECDD;     /* Alternating section background */
  --olivia-amber: #C98A1A;     /* Primary honey amber accent */
  --olivia-caramel: #9E650D;   /* Hover and emphasis accent */
  --olivia-espresso: #241A12;  /* Primary text and dark contrast elements */
  --olivia-cocoa: #6B5848;     /* Secondary muted text */
  --olivia-olive: #4F6346;     /* Botanical olive accent */
}
```

### Payment Badge Color Exceptions
External payment provider colors are preserved strictly on checkout payment option badges for immediate customer recognition:
- Vodafone Cash: `#E60000`
- InstaPay: `#5F259F`
- Bank Transfer (Local / IBAN SWIFT): `#1D4ED8`
- Cash on Delivery: `#4F6346`

---

## Typography
- **Arabic (`html[dir="rtl"]`):** Headings (`h1`–`h3`, `.font-display`) use `Alexandria`; body UI uses `IBM Plex Sans Arabic`.
- **English (`html[dir="ltr"]`):** Headings (`h1`–`h3`, `.font-display`) use `Cormorant Garamond`; body UI uses `DM Sans`.

---

## Layout & Assets
- **Logical CSS Utilities:** Components use direction-agnostic Tailwind utilities (`start-*`, `end-*`, `ps-*`, `pe-*`, `ms-*`, `text-start`, `text-end`) for consistent RTL/LTR alignment.
- **Reduced Motion Support:** Custom animation wrappers in `src/components/animations/` animate GPU-composited properties (`transform`, `opacity`) and respect `prefers-reduced-motion`.
- **Media Storage:** Uploaded product photography and customer transfer receipts are persisted in MongoDB GridFS (`olivia_uploads`) and streamed via `/api/files/:id`.
