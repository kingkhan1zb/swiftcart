# Changelog

## v1.0.0

- Editorial storefront: Ken Burns hero, marquee announcement bar, featured and new arrivals.
- Catalog with category/price/color/size filters, sorting, debounced search and pagination.
- Product page: gradient gallery, variants, stock, wishlist, reviews (verified buyer) and related products.
- Cart drawer + cart page with quantities, persisted cart and coupon codes (percent/fixed/expiry/usage limit).
- Test-mode checkout (form validated with Zod) with Stripe Checkout when configured and an instant demo payment otherwise.
- Account: order history and wishlist.
- Admin dashboard: revenue, orders, product CRUD with image-less gradient art, order status, coupon management.
- Stock decremented transactionally once per paid order; Stripe webhook is idempotent by session id.
- Demo Mode with 20 seeded products and orders, works with zero secrets.
- Drizzle schema for the full commerce model, Vitest unit tests, Playwright purchase e2e, screenshots, CI.
