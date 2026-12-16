"use client";

import Link from "next/link";
import { Heart, Package } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { useI18n } from "@/lib/i18n/provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";
import { formatDate, money } from "@/lib/utils";

export default function AccountPage() {
  const { customer, orders, wishlist, products, logout } = useShop();
  const { t, locale } = useI18n();
  const myOrders = customer ? orders.filter((o) => o.email === customer.email || o.email === "demo@swiftcart.dev") : [];
  const wished = products.filter((p) => wishlist.includes(p.id));

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1100px] px-5 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-semibold">{t("account.title")}</h1>
            <p className="mt-1 text-sm text-neutral-500">{customer ? `${customer.name} · ${customer.email}` : "Sign in to see your orders."}</p>
          </div>
          {customer ? (
            <Button variant="outline" onClick={logout}>{t("nav.login") === "Log in" ? "Sign out" : "سائن آؤٹ"}</Button>
          ) : (
            <Link href="/login"><Button>{t("nav.login")}</Button></Link>
          )}
        </div>

        <section className="mt-9">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-neutral-400"><Package className="h-4 w-4" />{t("account.orders")}</h2>
          {myOrders.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-black/15 py-14 text-center text-sm text-neutral-500 dark:border-white/15">{t("account.noOrders")}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {myOrders.map((o) => (
                <li key={o.id} className="rounded-2xl border border-black/[.08] p-5 dark:border-white/[.08]">
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <span className="font-mono text-xs text-neutral-400">{o.id}</span>
                    <Badge tone={o.status === "paid" ? "green" : o.status === "cancelled" ? "red" : "amber"}>{o.status}</Badge>
                    <span className="ms-auto font-mono">{money(o.total)}</span>
                    <span className="font-mono text-[11px] text-neutral-400">{formatDate(o.createdAt, locale)}</span>
                  </div>
                  <ul className="mt-3 space-y-1 text-sm text-neutral-600 dark:text-neutral-300">
                    {o.items.map((i) => <li key={`${i.productId}-${i.size}`}>{i.name} · {i.size} ×{i.qty}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-12">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-neutral-400"><Heart className="h-4 w-4" />{t("account.wishlist")} ({wished.length})</h2>
          {wished.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-400">Tap the heart on any product to save it here.</p>
          ) : (
            <div className="mt-5 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
              {wished.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
