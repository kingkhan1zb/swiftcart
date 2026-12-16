import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(1).max(120),
  category: z.enum(["apparel", "accessories", "home", "tech"]),
  price: z.number().int().min(0).max(10_000_000),
  stock: z.number().int().min(0).max(100_000),
  description: z.string().max(1000).default(""),
});

export const couponSchema = z.object({
  code: z.string().trim().min(2).max(24).transform((v) => v.toUpperCase()),
  kind: z.enum(["percent", "fixed"]),
  value: z.number().int().min(1).max(10_000),
  usageLimit: z.number().int().min(1).max(100_000),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  body: z.string().trim().min(3).max(600),
});

export const checkoutSchema = z.object({
  email: z.email(),
  name: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(200),
  city: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(80),
});
