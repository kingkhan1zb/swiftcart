"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Tag, Trash2 } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { useI18n } from "@/lib/i18n/provider";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { money } from "@/lib/utils";

export default function CartPage() {
  const { cart, products, totals, activeCouponObject, updateQty, removeItem, applyCoupon, clearCoupon } = useShop();
  const { t } = useI18n();
  const { toast } = useToast();
  const [code, setCode] = useState("");
  const detailed = cart.flatMap((i) => {
    const p = products.find((x) => x.id === i.productId);
    return p ? [{ ...i, product: p }] : [];
  });

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1100px] px-5 py-10">
        <h1 className="font-display text-4xl font-semibold">{t("cart.title")}</h1>
        {detailed.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-black/15 py-24 text-center dark:border-white/15">
            <p className="text-neutral-500">{t("cart.empty")}</p>
            <Link href="/products" className="mt-4 inline-block"><Button variant="outline">{t("cart.continue")}</Button></Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
            <ul className="divide-y divide-black/[.06] dark:divide-white/[.06]">
              {detailed.map((i) => (
                <li key={i.key} className="flex gap-4 py-5">
                  <div className="h-28 w-24 shrink-0 rounded-xl" style={{ background: `linear-gradient(135deg, ${i.product.gradient[0]}, ${i.product.gradient[1]})` }} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link href={`/products/${i.product.id}`} className="font-medium hover:text-orange-600">{i.product.name}</Link>
                    <p className="mt-0.5 font-mono text-xs text-neutral-400">{i.size} · {i.color}</p>
                    <div className="mt-auto flex items-center gap-3">
                      <div className="flex items-center rounded-full border border-black/15 dark:border-white/20">
                        <button onClick={() => updateQty(i.key, i.qty - 1)} className="grid h-8 w-8 place-items-center" aria-label="Decrease">−</button>
                        <span className="w-7 text-center font-mono text-xs">{i.qty}</span>
                        <button onClick={() => updateQty(i.key, i.qty + 1)} className="grid h-8 w-8 place-items-center" aria-label="Increase">+</button>
                      </div>
                      <button onClick={() => removeItem(i.key)} className="flex items-center gap-1 text-xs text-neutral-400 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" />{t("cart.remove")}</button>
                    </div>
                  </div>
                  <p className="font-mono text-sm">{money(i.product.price * i.qty)}</p>
                </li>
              ))}
            </ul>

            <aside className="h-fit rounded-2xl border border-black/[.08] p-6 dark:border-white/[.08]">
              <h2 className="font-medium">{t("cart.total")}</h2>
              <div className="mt-5 flex gap-2">
                <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder={t("cart.coupon")} aria-label={t("cart.coupon")} />
                <Button
                  variant="outline"
                  onClick={() => {
                    const result = applyCoupon(code);
                    toast(result.message, result.ok ? "success" : "error");
                    if (result.ok) setCode("");
                  }}
                >
                  <Tag className="h-4 w-4" />{t("cart.apply")}
                </Button>
              </div>
              <p className="mt-1.5 text-[11px] text-neutral-400">Try SAVE10 or WELCOME20</p>
              {activeCouponObject && (
                <div className="mt-3 flex items-center justify-between rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-600">
                  <span className="font-mono">{activeCouponObject.code}</span>
                  <button onClick={clearCoupon} className="hover:underline">{t("cart.remove")}</button>
                </div>
              )}
              <dl className="mt-5 space-y-2 border-t border-black/[.06] pt-4 text-sm dark:border-white/[.06]">
                <div className="flex justify-between"><dt>{t("cart.subtotal")}</dt><dd className="font-mono">{money(totals.subtotal)}</dd></div>
                <div className="flex justify-between text-emerald-600"><dt>{t("cart.discount")}</dt><dd className="font-mono">−{money(totals.discount)}</dd></div>
                <div className="flex justify-between text-base font-semibold"><dt>{t("cart.total")}</dt><dd className="font-mono">{money(totals.total)}</dd></div>
              </dl>
              <Link href="/checkout"><Button className="mt-5 w-full" size="lg">{t("cart.checkout")}<ArrowRight className="h-4 w-4" /></Button></Link>
              <Link href="/products" className="mt-3 block text-center text-xs text-neutral-400 hover:text-orange-600">{t("cart.continue")}</Link>
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
