"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages, Menu, Moon, ShoppingBag, Sun, User, X } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { useI18n } from "@/lib/i18n/provider";
import { useTheme } from "@/lib/theme";
import { cn, money } from "@/lib/utils";
import { Button } from "./ui/button";

export function SiteHeader() {
  const { cart, totals, products, customer, updateQty, removeItem } = useShop();
  const { t, locale, setLocale } = useI18n();
  const { theme, toggle } = useTheme();
  const path = usePathname();
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const count = cart.reduce((n, i) => n + i.qty, 0);
  const detailed = cart.flatMap((i) => {
    const p = products.find((x) => x.id === i.productId);
    return p ? [{ ...i, product: p }] : [];
  });

  const links = [
    { href: "/products", label: t("nav.shop") },
    { href: "/products?sort=new", label: t("nav.new") },
    { href: "/products?category=apparel", label: t("nav.collections") },
    { href: "/account", label: t("nav.account") },
  ];

  return (
    <>
      <div className="overflow-hidden border-b border-black/[.06] bg-[#0a0a0b] py-2 text-[11px] tracking-wide text-white dark:border-white/[.06]">
        <div className="flex w-max animate-marquee gap-16 whitespace-nowrap px-6">
          {[0, 1, 2, 3].map((i) => <span key={i}>{t("announce")}</span>)}
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-black/[.06] bg-[var(--bg)]/85 backdrop-blur-xl dark:border-white/[.06]">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-5">
          <button className="md:hidden" onClick={() => setMobileOpen(true)} aria-label="Menu"><Menu className="h-5 w-5" /></button>
          <Link href="/" className="font-display text-2xl font-semibold tracking-tight">SwiftCart</Link>
          <nav className="hidden items-center gap-7 text-sm md:flex" aria-label="Main">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className={cn("text-neutral-600 transition hover:text-orange-600 dark:text-neutral-300 dark:hover:text-white", path === l.href.split("?")[0] && "text-orange-600 dark:text-white")}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-1">
            <button onClick={() => setLocale(locale === "en" ? "ur" : "en")} className="inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-xs text-neutral-500 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/10" aria-label="Switch language">
              <Languages className="h-4 w-4" />{locale === "en" ? "UR" : "EN"}
            </button>
            <button onClick={toggle} className="grid h-9 w-9 place-items-center rounded-full text-neutral-500 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/10" aria-label="Toggle theme">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link href="/account" className="grid h-9 w-9 place-items-center rounded-full text-neutral-500 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/10" aria-label="Account">
              <User className="h-4 w-4" />
            </Link>
            <button onClick={() => setCartOpen(true)} className="relative grid h-9 w-9 place-items-center rounded-full hover:bg-black/5 dark:hover:bg-white/10" aria-label={`Cart (${count})`}>
              <ShoppingBag className="h-4 w-4" />
              {count > 0 && <span className="absolute -end-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#F97316] px-1 text-[10px] font-bold text-white">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 md:hidden" onClick={() => setMobileOpen(false)}>
          <nav className="h-full w-72 bg-[var(--bg)] p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <span className="font-display text-xl">SwiftCart</span>
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-8 space-y-4">
              {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)} className="block text-lg">{l.label}</Link>)}
            </div>
          </nav>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/40" onClick={() => setCartOpen(false)}>
          <aside className="animate-slide-in ms-auto flex h-full w-full max-w-sm flex-col bg-[var(--bg)] p-5 shadow-2xl" onClick={(e) => e.stopPropagation()} aria-label={t("cart.title")}>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">{t("cart.title")}</h2>
              <button onClick={() => setCartOpen(false)} aria-label="Close cart"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-5 flex-1 space-y-4 overflow-y-auto">
              {detailed.length === 0 && <p className="text-sm text-neutral-500">{t("cart.empty")}</p>}
              {detailed.map((i) => (
                <div key={i.key} className="flex gap-3">
                  <div className="h-16 w-14 shrink-0 rounded-lg" style={{ background: `linear-gradient(135deg, ${i.product.gradient[0]}, ${i.product.gradient[1]})` }} />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-medium">{i.product.name}</p>
                    <p className="font-mono text-[11px] text-neutral-400">{i.size} · {money(i.product.price)}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <button onClick={() => updateQty(i.key, i.qty - 1)} className="h-5 w-5 rounded border border-black/10 text-xs dark:border-white/15" aria-label="Decrease">−</button>
                      <span className="font-mono text-xs">{i.qty}</span>
                      <button onClick={() => updateQty(i.key, i.qty + 1)} className="h-5 w-5 rounded border border-black/10 text-xs dark:border-white/15" aria-label="Increase">+</button>
                      <button onClick={() => removeItem(i.key)} className="ms-auto text-[11px] text-neutral-400 hover:text-red-500">{t("cart.remove")}</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-black/[.06] pt-4 dark:border-white/[.08]">
              <div className="flex justify-between text-sm"><span>{t("cart.subtotal")}</span><span className="font-mono">{money(totals.subtotal)}</span></div>
              {totals.discount > 0 && <div className="mt-1 flex justify-between text-sm text-emerald-600"><span>{t("cart.discount")}</span><span className="font-mono">-{money(totals.discount)}</span></div>}
              <div className="mt-1 flex justify-between font-semibold"><span>{t("cart.total")}</span><span className="font-mono">{money(totals.total)}</span></div>
              <Link href="/cart" onClick={() => setCartOpen(false)}><Button className="mt-4 w-full" disabled={!detailed.length}>{t("cart.checkout")}</Button></Link>
              {!customer && <p className="mt-2 text-center text-[11px] text-neutral-400">Guest checkout allowed</p>}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
