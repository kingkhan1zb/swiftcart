# SwiftCart

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Stripe](https://img.shields.io/badge/Stripe-test%20mode-635BFF?logo=stripe)](https://stripe.com)
[![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![CI](https://github.com/kingkhan1zb/swiftcart/actions/workflows/ci.yml/badge.svg)](https://github.com/kingkhan1zb/swiftcart/actions/workflows/ci.yml)

**Live:** https://swiftcart-jade.vercel.app
**Repo:** https://github.com/kingkhan1zb/swiftcart

A complete e-commerce storefront plus admin dashboard: catalog, variants, cart, coupons, test checkout, orders and inventory.

## Highlights

- Next.js 16 App Router, React 19, TypeScript `strict`, Tailwind v4 (editorial Fraunces + Inter), ESLint + Prettier
- Storefront: marquee bar, Ken Burns hero, featured/new arrivals, catalog with category/price/color/size filters, sorting, debounced search, pagination
- Product page: gradient gallery, variants, stock, wishlist, verified-buyer reviews, related products
- Cart drawer + cart page with quantities and coupon codes (percent/fixed, expiry, usage limit)
- Checkout validated with Zod, Stripe Checkout in test mode when configured, instant demo payment otherwise
- Admin: revenue/orders/top products/low-stock overview, product CRUD, order status, coupon management
- Stock decremented transactionally once per paid order; Stripe webhook idempotent by session id
- Demo Mode: 20 seeded products + orders, fully usable with zero secrets
- Drizzle schema for the complete commerce model, committed migration
- Dark + light, English + Urdu RTL, reduced motion, toasts, skeletons, empty states
- Vitest unit tests (cart math, coupons, idempotent stock, catalog), Playwright purchase e2e, screenshots, GitHub Actions CI

## Screenshots

| Desktop (1440×900) | Mobile (390×844) |
|---|---|
| ![Home desktop](shots/home-desktop.png) | ![Home mobile](shots/home-mobile.png) |
| ![Catalog desktop](shots/catalog-desktop.png) | ![Catalog mobile](shots/catalog-mobile.png) |
| ![Product desktop](shots/product-desktop.png) | ![Product mobile](shots/product-mobile.png) |
| ![Admin desktop](shots/admin-desktop.png) | ![Admin mobile](shots/admin-mobile.png) |

## Architecture

```
Storefront (Next.js App Router)
 ├── /products, /products/[id]   catalog + PDP
 ├── /cart → /checkout → /success
 ├── /account                    orders + wishlist
 ├── /admin                      revenue · products · orders · coupons
 ├── /api/checkout               Stripe test Checkout | demo payment
 └── /api/webhook/stripe         signed, idempotent stock decrement
            │
            ▼
   Postgres (Drizzle) ── Demo Mode: localStorage
```

Commerce logic lives in `src/lib/shop-logic.ts` (pure, unit tested): `subtotal`, `couponDiscount`, `orderTotal`, `applyPaidOrder`, `filterProducts`, `paginate`.

## Run locally

```bash
pnpm install
pnpm dev
# http://localhost:3000
```

Demo: on `/login` click **Continue as demo shopper** (admin dashboard unlocked). Coupons: `SAVE10`, `WELCOME20`. Test card: `4242 4242 4242 4242`.

Configure `.env.local` from `.env.example` for real services:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Postgres (Supabase free) |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Product images + auth |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Test-mode payments |
| `BREVO_API_KEY`, `EMAIL_FROM` | Order confirmation email |
| `NEXT_PUBLIC_POSTHOG_KEY`, `SENTRY_DSN` | Optional observability |

## Quality checks

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
pnpm exec playwright test   # needs `pnpm exec playwright install chromium`
pnpm shots
```

The e2e covers browse → add to cart → coupon → checkout → order visible in admin.
