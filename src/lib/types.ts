export type Product = {
  id: string;
  name: string;
  category: "apparel" | "accessories" | "home" | "tech";
  price: number;
  compareAt?: number;
  colors: string[];
  sizes: string[];
  stock: number;
  rating: number;
  reviewCount: number;
  description: string;
  gradient: [string, string];
  createdAt: number;
  featured?: boolean;
};

export type CartItem = { key: string; productId: string; size: string; color: string; qty: number };
export type Coupon = { code: string; kind: "percent" | "fixed"; value: number; expiresAt: number; usageLimit: number; used: number };
export type OrderItem = { productId: string; name: string; size: string; color: string; qty: number; price: number };
export type Order = { id: string; email: string; items: OrderItem[]; subtotal: number; discount: number; total: number; status: "paid" | "shipped" | "delivered" | "cancelled"; coupon?: string; createdAt: number };
export type Review = { id: string; productId: string; author: string; rating: number; body: string; verified: boolean; createdAt: number };
export type Customer = { email: string; name: string };
