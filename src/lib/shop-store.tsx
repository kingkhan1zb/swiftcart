"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { SEED_PRODUCTS } from "./catalog";
import { applyPaidOrder, couponDiscount, orderTotal, toOrderItems } from "./shop-logic";
import type { CartItem, Coupon, Customer, Order, Product, Review } from "./types";
import { uid } from "./utils";

type State = {
  customer: Customer | null;
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  coupons: Coupon[];
  reviews: Review[];
  wishlist: string[];
  processedOrders: string[];
  activeCoupon: string | null;
};

const KEY = "sc.state.v1";
const EMPTY: State = { customer: null, products: [], cart: [], orders: [], coupons: [], reviews: [], wishlist: [], processedOrders: [], activeCoupon: null };

function seedState(): State {
  const now = Date.now();
  const orders: Order[] = [
    {
      id: "ORD-1001",
      email: "demo@swiftcart.dev",
      items: [{ productId: "p_1", name: "Aurora Linen Shirt", size: "M", color: "#111827", qty: 1, price: 6800 }],
      subtotal: 6800,
      discount: 0,
      total: 6800,
      status: "paid",
      createdAt: now - 6 * 86_400_000,
    },
    {
      id: "ORD-1002",
      email: "sara@example.com",
      items: [{ productId: "p_15", name: "Flux Mechanical Keyboard", size: "One size", color: "#111827", qty: 1, price: 14900 }],
      subtotal: 14900,
      discount: 1490,
      total: 13410,
      status: "shipped",
      coupon: "SAVE10",
      createdAt: now - 2 * 86_400_000,
    },
  ];
  return {
    customer: null,
    products: SEED_PRODUCTS,
    cart: [],
    orders,
    coupons: [
      { code: "SAVE10", kind: "percent", value: 10, expiresAt: now + 30 * 86_400_000, usageLimit: 100, used: 1 },
      { code: "WELCOME20", kind: "fixed", value: 2000, expiresAt: now + 60 * 86_400_000, usageLimit: 50, used: 0 },
      { code: "EXPIRED", kind: "percent", value: 50, expiresAt: now - 86_400_000, usageLimit: 10, used: 3 },
    ],
    reviews: [
      { id: "r1", productId: "p_1", author: "Sara K.", rating: 5, body: "The linen is soft and the fit is perfect.", verified: true, createdAt: now - 4 * 86_400_000 },
      { id: "r2", productId: "p_15", author: "Ali R.", rating: 4, body: "Great typing feel, slightly tall for my desk.", verified: true, createdAt: now - 2 * 86_400_000 },
    ],
    wishlist: [],
    processedOrders: [],
    activeCoupon: null,
  };
}

type Ctx = State & {
  ready: boolean;
  isAdmin: boolean;
  activeCouponObject: Coupon | undefined;
  totals: { subtotal: number; discount: number; total: number };
  login: (name: string, email: string) => void;
  demoLogin: () => void;
  logout: () => void;
  addToCart: (productId: string, size: string, color: string) => void;
  updateQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  clearCoupon: () => void;
  placeOrder: (email: string, name: string) => string;
  updateOrderStatus: (id: string, status: Order["status"]) => void;
  addReview: (productId: string, rating: number, body: string) => void;
  toggleWishlist: (productId: string) => void;
  saveProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  createCoupon: (coupon: Coupon) => void;
};

const ShopContext = createContext<Ctx | null>(null);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(KEY);
    setState(raw ? { ...EMPTY, ...(JSON.parse(raw) as State) } : seedState());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

  const update = useCallback((fn: (s: State) => State) => setState((s) => fn(s)), []);

  const activeCouponObject = state.coupons.find((c) => c.code === state.activeCoupon);
  const totals = orderTotal(state.cart, state.products, activeCouponObject);

  const value = useMemo<Ctx>(
    () => ({
      ...state,
      ready,
      isAdmin: Boolean(state.customer?.email.toLowerCase().includes("admin") || state.customer?.email === "demo@swiftcart.dev"),
      activeCouponObject,
      totals,
      login: (name, email) => update((s) => ({ ...s, customer: { name, email } })),
      demoLogin: () =>
        update(() => ({
          ...seedState(),
          customer: { name: "Demo Admin", email: "admin@swiftcart.dev" },
        })),
      logout: () => update((s) => ({ ...s, customer: null })),
      addToCart: (productId, size, color) =>
        update((s) => {
          const key = `${productId}-${size}-${color}`;
          const existing = s.cart.find((i) => i.key === key);
          const cart = existing
            ? s.cart.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
            : [...s.cart, { key, productId, size, color, qty: 1 }];
          return { ...s, cart };
        }),
      updateQty: (key, qty) =>
        update((s) => ({ ...s, cart: qty <= 0 ? s.cart.filter((i) => i.key !== key) : s.cart.map((i) => (i.key === key ? { ...i, qty } : i)) })),
      removeItem: (key) => update((s) => ({ ...s, cart: s.cart.filter((i) => i.key !== key) })),
      applyCoupon: (code) => {
        const coupon = state.coupons.find((c) => c.code === code.trim().toUpperCase());
        if (!coupon) return { ok: false, message: "Coupon not found" };
        if (coupon.expiresAt < Date.now()) return { ok: false, message: "Coupon expired" };
        if (coupon.used >= coupon.usageLimit) return { ok: false, message: "Coupon usage limit reached" };
        update((s) => ({ ...s, activeCoupon: coupon.code }));
        return { ok: true, message: `${coupon.code} applied` };
      },
      clearCoupon: () => update((s) => ({ ...s, activeCoupon: null })),
      placeOrder: (email, name) => {
        const id = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
        update((s) => {
          const coupon = s.coupons.find((c) => c.code === s.activeCoupon);
          const t = orderTotal(s.cart, s.products, coupon);
          const order: Order = {
            id,
            email,
            items: toOrderItems(s.cart, s.products),
            subtotal: t.subtotal,
            discount: t.discount,
            total: t.total,
            status: "paid",
            coupon: coupon?.code,
            createdAt: Date.now(),
          };
          const processed = new Set(s.processedOrders);
          return {
            ...s,
            customer: s.customer ?? { name, email },
            orders: [order, ...s.orders],
            products: applyPaidOrder(s.products, order, processed),
            processedOrders: [...processed],
            coupons: s.coupons.map((c) => (c.code === coupon?.code ? { ...c, used: c.used + 1 } : c)),
            cart: [],
            activeCoupon: null,
          };
        });
        return id;
      },
      updateOrderStatus: (id, status) =>
        update((s) => {
          const processed = new Set(s.processedOrders);
          const order = s.orders.find((o) => o.id === id);
          const products = order && status === "paid" ? applyPaidOrder(s.products, { ...order, status }, processed) : s.products;
          return { ...s, products, processedOrders: [...processed], orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) };
        }),
      addReview: (productId, rating, body) =>
        update((s) => ({
          ...s,
          reviews: [{ id: uid("r"), productId, author: s.customer?.name ?? "Guest", rating, body, verified: Boolean(s.orders.some((o) => o.items.some((i) => i.productId === productId))), createdAt: Date.now() }, ...s.reviews],
          products: s.products.map((p) => (p.id === productId ? { ...p, reviewCount: p.reviewCount + 1 } : p)),
        })),
      toggleWishlist: (productId) =>
        update((s) => ({ ...s, wishlist: s.wishlist.includes(productId) ? s.wishlist.filter((p) => p !== productId) : [...s.wishlist, productId] })),
      saveProduct: (product) =>
        update((s) => ({
          ...s,
          products: s.products.some((p) => p.id === product.id) ? s.products.map((p) => (p.id === product.id ? product : p)) : [{ ...product, id: product.id || uid("p") }, ...s.products],
        })),
      deleteProduct: (id) => update((s) => ({ ...s, products: s.products.filter((p) => p.id !== id) })),
      createCoupon: (coupon) => update((s) => ({ ...s, coupons: [coupon, ...s.coupons] })),
    }),
    [state, ready, activeCouponObject, totals, update],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}

export { couponDiscount };
