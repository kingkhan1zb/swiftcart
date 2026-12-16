import type { CartItem, Coupon, Order, OrderItem, Product } from "./types";

export function cartItemsDetailed(cart: CartItem[], products: Product[]): Array<CartItem & { product: Product }> {
  return cart.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);
    return product ? [{ ...item, product }] : [];
  });
}

export function subtotal(cart: CartItem[], products: Product[]): number {
  return cartItemsDetailed(cart, products).reduce((sum, item) => sum + item.product.price * item.qty, 0);
}

export function couponDiscount(coupon: Coupon | undefined, amount: number, now = Date.now()): number {
  if (!coupon) return 0;
  if (coupon.expiresAt < now || coupon.used >= coupon.usageLimit) return 0;
  const raw = coupon.kind === "percent" ? Math.round((amount * coupon.value) / 100) : coupon.value;
  return Math.min(raw, amount);
}

export function orderTotal(cart: CartItem[], products: Product[], coupon?: Coupon) {
  const sub = subtotal(cart, products);
  const discount = couponDiscount(coupon, sub);
  return { subtotal: sub, discount, total: sub - discount };
}

export function toOrderItems(cart: CartItem[], products: Product[]): OrderItem[] {
  return cartItemsDetailed(cart, products).map(({ product, size, color, qty }) => ({
    productId: product.id,
    name: product.name,
    size,
    color,
    qty,
    price: product.price,
  }));
}

/** Decrements stock for paid orders. Idempotent: an already-paid order is skipped. */
export function applyPaidOrder(products: Product[], order: Pick<Order, "id" | "items" | "status">, processedOrderIds: Set<string>): Product[] {
  if (order.status !== "paid" || processedOrderIds.has(order.id)) return products;
  processedOrderIds.add(order.id);
  return products.map((p) => {
    const bought = order.items.filter((i) => i.productId === p.id).reduce((n, i) => n + i.qty, 0);
    return bought ? { ...p, stock: Math.max(0, p.stock - bought) } : p;
  });
}

export type CatalogFilter = { category?: string; search?: string; min?: number; max?: number; colors?: string[]; size?: string; sort?: "new" | "price-asc" | "price-desc" | "rating" };

export function filterProducts(products: Product[], filter: CatalogFilter): Product[] {
  const search = filter.search?.trim().toLowerCase();
  const list = products.filter((p) => {
    if (filter.category && filter.category !== "all" && p.category !== filter.category) return false;
    if (filter.min !== undefined && p.price < filter.min) return false;
    if (filter.max !== undefined && p.price > filter.max) return false;
    if (filter.colors?.length && !filter.colors.some((c) => p.colors.includes(c))) return false;
    if (filter.size && filter.size !== "all" && !p.sizes.includes(filter.size)) return false;
    if (search && !`${p.name} ${p.description}`.toLowerCase().includes(search)) return false;
    return true;
  });
  switch (filter.sort) {
    case "price-asc": return list.sort((a, b) => a.price - b.price);
    case "price-desc": return list.sort((a, b) => b.price - a.price);
    case "rating": return list.sort((a, b) => b.rating - a.rating);
    default: return list.sort((a, b) => b.createdAt - a.createdAt);
  }
}

export function paginate<T>(items: T[], page: number, perPage: number): { items: T[]; pages: number } {
  const pages = Math.max(1, Math.ceil(items.length / perPage));
  const safe = Math.min(Math.max(1, page), pages);
  return { items: items.slice((safe - 1) * perPage, safe * perPage), pages };
}
