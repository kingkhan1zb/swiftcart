"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Plus } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { useToast } from "./ui/toast";
import { money } from "@/lib/utils";
import { productGradient } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addToCart, wishlist, toggleWishlist } = useShop();
  const { toast } = useToast();
  const [hover, setHover] = useState(false);
  const wished = wishlist.includes(product.id);

  return (
    <div className="animate-fade-up group relative" style={{ animationDelay: `${index * 40}ms` }} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <Link href={`/products/${product.id}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl" style={{ background: productGradient(product, hover ? 200 : 135), transition: "background 300ms" }}>
          {product.compareAt && <span className="absolute start-3 top-3 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-orange-600">Sale</span>}
          {product.stock === 0 && <span className="absolute inset-0 grid place-items-center bg-black/40 text-sm font-semibold text-white">Sold out</span>}
          <button
            onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            className="absolute end-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/85 text-neutral-700 backdrop-blur transition hover:scale-105"
          >
            <Heart className={`h-4 w-4 ${wished ? "fill-orange-500 text-orange-500" : ""}`} />
          </button>
          <div className={`absolute inset-x-3 bottom-3 transition-all duration-300 ${hover ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
            <button
              onClick={(e) => {
                e.preventDefault();
                if (product.stock === 0) return;
                addToCart(product.id, product.sizes[0]!, product.colors[0]!);
                toast(`${product.name} added`, "success");
              }}
              disabled={product.stock === 0}
              className="flex w-full items-center justify-center gap-1.5 rounded-full bg-white/95 py-2 text-xs font-semibold text-neutral-900 shadow-lg backdrop-blur disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" /> Quick add
            </button>
          </div>
        </div>
      </Link>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <Link href={`/products/${product.id}`} className="text-sm font-medium hover:text-orange-600">{product.name}</Link>
          <p className="mt-0.5 text-[11px] text-neutral-400">★ {product.rating.toFixed(1)} · {product.reviewCount} reviews</p>
        </div>
        <p className="font-mono text-sm">
          {money(product.price)}
          {product.compareAt && <span className="ms-1 text-[11px] text-neutral-400 line-through">{money(product.compareAt)}</span>}
        </p>
      </div>
    </div>
  );
}
