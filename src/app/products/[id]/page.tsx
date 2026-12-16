"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Heart, Minus, Plus, ShieldCheck, Star, Truck } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { useI18n } from "@/lib/i18n/provider";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";
import { productGradient } from "@/lib/catalog";
import { reviewSchema } from "@/lib/validation";
import { formatDate, money } from "@/lib/utils";

export default function ProductPage() {
  const params = useParams<{ id: string }>();
  const { products, reviews, addToCart, wishlist, toggleWishlist, addReview, customer, orders } = useShop();
  const { t, locale } = useI18n();
  const { toast } = useToast();
  const product = products.find((p) => p.id === params.id);
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [view, setView] = useState(0);
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");

  if (!product) {
    return (
      <>
        <SiteHeader />
        <main className="grid min-h-[50vh] place-items-center text-neutral-500">Product not found.</main>
        <SiteFooter />
      </>
    );
  }

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const wished = wishlist.includes(product.id);
  const ownsProduct = orders.some((o) => o.items.some((i) => i.productId === product.id));

  function submitReview(e: React.FormEvent) {
    e.preventDefault();
    const parsed = reviewSchema.safeParse({ productId: product!.id, rating, body });
    if (!parsed.success) { toast(parsed.error.issues[0]?.message ?? "Invalid review", "error"); return; }
    addReview(product!.id, rating, body);
    setBody("");
    toast("Review posted", "success");
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-5 py-10">
        <nav className="text-xs text-neutral-400">
          <Link href="/products" className="hover:text-orange-600">Shop</Link> / <span className="capitalize">{product.category}</span> / <span className="text-neutral-600 dark:text-neutral-300">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <div>
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl" style={{ background: productGradient(product, 120 + view * 40), transition: "background 400ms" }}>
              {product.compareAt && <span className="absolute start-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase text-orange-600">Sale</span>}
            </div>
            <div className="mt-3 flex gap-3">
              {[0, 1, 2].map((i) => (
                <button key={i} onClick={() => setView(i)} aria-label={`View ${i + 1}`} className={`h-20 w-16 rounded-xl transition ${view === i ? "ring-2 ring-orange-500 ring-offset-2" : "opacity-70 hover:opacity-100"}`} style={{ background: productGradient(product, 120 + i * 40) }} />
              ))}
            </div>
          </div>

          <div>
            <h1 className="font-display text-4xl font-semibold">{product.name}</h1>
            <div className="mt-2 flex items-center gap-3 text-sm">
              <span className="flex items-center gap-1 text-orange-500"><Star className="h-4 w-4 fill-current" />{product.rating.toFixed(1)}</span>
              <span className="text-neutral-400">{product.reviewCount} reviews</span>
              {product.stock > 0 ? <Badge tone="green">{product.stock} {t("product.stock")}</Badge> : <Badge tone="red">{t("product.soldOut")}</Badge>}
            </div>
            <p className="mt-5 flex items-baseline gap-3 font-mono text-2xl">
              {money(product.price)}
              {product.compareAt && <span className="text-sm text-neutral-400 line-through">{money(product.compareAt)}</span>}
            </p>
            <p className="mt-5 text-neutral-600 dark:text-neutral-300">{product.description}</p>

            <div className="mt-7">
              <Label>{t("product.size")}</Label>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button key={s} onClick={() => setSize(s)} className={`rounded-xl border px-3.5 py-2 text-sm transition ${size === s ? "border-orange-500 bg-orange-500/10 text-orange-600" : "border-black/10 hover:border-black/30 dark:border-white/15"}`}>{s}</button>
                ))}
              </div>
            </div>
            <div className="mt-5">
              <Label>{t("product.color")}</Label>
              <div className="flex gap-2">
                {product.colors.map((c) => (
                  <button key={c} onClick={() => setColor(c)} aria-label={`Color ${c}`} className={`h-8 w-8 rounded-full border-2 transition ${color === c ? "scale-110 border-orange-500" : "border-transparent"}`} style={{ background: c }} />
                ))}
              </div>
            </div>

            <div className="mt-7 flex items-center gap-3">
              <div className="flex items-center rounded-full border border-black/15 dark:border-white/20">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-10 w-10 place-items-center" aria-label="Decrease quantity"><Minus className="h-3.5 w-3.5" /></button>
                <span className="w-8 text-center font-mono text-sm">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))} className="grid h-10 w-10 place-items-center" aria-label="Increase quantity"><Plus className="h-3.5 w-3.5" /></button>
              </div>
              <Button
                size="lg"
                className="flex-1"
                disabled={product.stock === 0}
                onClick={() => {
                  addToCart(product.id, size ?? product.sizes[0]!, color ?? product.colors[0]!);
                  for (let i = 1; i < qty; i++) addToCart(product.id, size ?? product.sizes[0]!, color ?? product.colors[0]!);
                  toast(`${product.name} ×${qty} added to cart`, "success");
                }}
              >
                {product.stock === 0 ? t("product.soldOut") : t("product.add")}
              </Button>
              <button onClick={() => toggleWishlist(product.id)} aria-label="Wishlist" className="grid h-12 w-12 place-items-center rounded-full border border-black/15 dark:border-white/20">
                <Heart className={`h-5 w-5 ${wished ? "fill-orange-500 text-orange-500" : ""}`} />
              </button>
            </div>

            <div className="mt-7 grid gap-2 text-xs text-neutral-500">
              <span className="flex items-center gap-2"><Truck className="h-4 w-4" />Free shipping over $75 · 2-5 business days</span>
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" />30-day returns · secure test checkout</span>
            </div>
          </div>
        </div>

        <section className="mt-16 border-t border-black/[.06] pt-10 dark:border-white/[.06]">
          <h2 className="font-display text-2xl font-semibold">{t("product.reviews")} <span className="text-neutral-400">({productReviews.length})</span></h2>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
            <ul className="space-y-4">
              {productReviews.map((r) => (
                <li key={r.id} className="rounded-2xl border border-black/[.08] p-4 dark:border-white/[.08]">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">{r.author}</span>
                    <span className="text-orange-500">{stars(r.rating)}</span>
                    {r.verified && <Badge tone="green">{t("product.verified")}</Badge>}
                    <span className="ms-auto font-mono text-[11px] text-neutral-400">{formatDate(r.createdAt, locale)}</span>
                  </div>
                  <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">{r.body}</p>
                </li>
              ))}
              {productReviews.length === 0 && <li className="text-sm text-neutral-400">No reviews yet.</li>}
            </ul>
            <form onSubmit={submitReview} className="h-fit rounded-2xl border border-black/[.08] p-5 dark:border-white/[.08]">
              <p className="font-medium">{t("product.write")}</p>
              {customer && ownsProduct && <p className="mt-1 text-xs text-emerald-600">{t("product.verified")}</p>}
              <div className="mt-3 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`} className={`text-xl ${n <= rating ? "text-orange-500" : "text-neutral-300"}`}>★</button>
                ))}
              </div>
              <Label htmlFor="review-body" className="mt-3">Your review</Label>
              <Textarea id="review-body" value={body} onChange={(e) => setBody(e.target.value)} placeholder="What did you think?" />
              <Button type="submit" className="mt-3 w-full" size="sm">{t("product.submit")}</Button>
            </form>
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-2xl font-semibold">{t("product.related")}</h2>
            <div className="mt-6 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

function stars(rating: number) {
  return "★★★★★".slice(0, rating).padEnd(5, "☆");
}
