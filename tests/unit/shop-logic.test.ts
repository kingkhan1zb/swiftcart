import { describe, expect, it } from "vitest";
import { applyPaidOrder, couponDiscount, filterProducts, orderTotal, paginate, subtotal, toOrderItems } from "@/lib/shop-logic";
import { SEED_PRODUCTS } from "@/lib/catalog";
import type { CartItem, Coupon, Product } from "@/lib/types";

const products = SEED_PRODUCTS;
const cart: CartItem[] = [
  { key: "p_1-M-#111827", productId: "p_1", size: "M", color: "#111827", qty: 2 },
  { key: "p_15-One size-#111827", productId: "p_15", size: "One size", color: "#111827", qty: 1 },
];

const coupon = (patch: Partial<Coupon> = {}): Coupon => ({ code: "SAVE10", kind: "percent", value: 10, expiresAt: Date.now() + 1000, usageLimit: 10, used: 0, ...patch });

describe("cart math", () => {
  it("computes subtotal from variants", () => {
    expect(subtotal(cart, products)).toBe(6800 * 2 + 14900);
  });

  it("applies percent and fixed coupons with caps", () => {
    const sub = subtotal(cart, products);
    expect(couponDiscount(coupon(), sub)).toBe(Math.round(sub * 0.1));
    expect(couponDiscount(coupon({ kind: "fixed", value: 2000 }), sub)).toBe(2000);
    expect(couponDiscount(coupon({ kind: "fixed", value: 999_999 }), sub)).toBe(sub);
  });

  it("rejects expired or exhausted coupons", () => {
    expect(couponDiscount(coupon({ expiresAt: Date.now() - 1 }), 1000)).toBe(0);
    expect(couponDiscount(coupon({ used: 10 }), 1000)).toBe(0);
    expect(couponDiscount(undefined, 1000)).toBe(0);
  });

  it("returns totals and order items", () => {
    const t = orderTotal(cart, products, coupon());
    expect(t.total).toBe(t.subtotal - t.discount);
    expect(toOrderItems(cart, products)).toHaveLength(2);
  });
});

describe("paid order processing", () => {
  it("decrements stock once (idempotent)", () => {
    const processed = new Set<string>();
    const order = { id: "ORD-1", status: "paid" as const, items: [{ productId: "p_1", name: "x", size: "M", color: "#000", qty: 2, price: 6800 }] };
    const after = applyPaidOrder(products, order, processed);
    const again = applyPaidOrder(after, order, processed);
    expect(after.find((p) => p.id === "p_1")!.stock).toBe(products.find((p) => p.id === "p_1")!.stock - 2);
    expect(again).toBe(after);
  });

  it("ignores unpaid orders", () => {
    const processed = new Set<string>();
    const order = { id: "ORD-2", status: "shipped" as const, items: [] };
    expect(applyPaidOrder(products, order, processed)).toBe(products);
  });
});

describe("catalog", () => {
  it("filters by category, search, price and sorts", () => {
    expect(filterProducts(products, { category: "tech" }).every((p) => p.category === "tech")).toBe(true);
    expect(filterProducts(products, { search: "linen" }).map((p) => p.name)).toContain("Aurora Linen Shirt");
    expect(filterProducts(products, { min: 10000, sort: "price-asc" }).every((p: Product) => p.price >= 10000)).toBe(true);
    const sorted = filterProducts(products, { sort: "price-asc" });
    expect(sorted[0]!.price).toBeLessThanOrEqual(sorted[1]!.price);
  });

  it("paginates safely", () => {
    expect(paginate(Array.from({ length: 20 }, (_, i) => i), 1, 8).items).toHaveLength(8);
    expect(paginate([1, 2, 3], 99, 2).items).toEqual([3]);
    expect(paginate([], 1, 8).pages).toBe(1);
  });
});
