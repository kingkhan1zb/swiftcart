"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { useI18n } from "@/lib/i18n/provider";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/utils";

export default function SuccessPage() {
  const { orders } = useShop();
  const { t } = useI18n();
  const [orderId, setOrderId] = useState("");
  useEffect(() => {
    setOrderId(new URLSearchParams(window.location.search).get("order") ?? "");
  }, []);
  const order = orders.find((o) => o.id === orderId);

  return (
    <main className="grid min-h-screen place-items-center px-5">
      <div className="w-full max-w-md rounded-2xl border border-black/[.08] bg-white/80 p-8 text-center dark:border-white/[.08] dark:bg-[#141416]/80">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
        <h1 className="font-display mt-4 text-3xl font-semibold">{t("checkout.success")}</h1>
        <p className="mt-2 text-sm text-neutral-500">{t("checkout.success.sub")}</p>
        {order && (
          <div className="mt-6 rounded-xl bg-black/[.03] p-4 text-sm dark:bg-white/[.04]">
            <p className="font-mono text-xs text-neutral-400">{order.id}</p>
            <ul className="mt-2 space-y-1 text-start">
              {order.items.map((i) => <li key={`${i.productId}-${i.size}`} className="flex justify-between gap-2"><span className="truncate">{i.name} ×{i.qty}</span><span className="font-mono">{money(i.price * i.qty)}</span></li>)}
            </ul>
            <p className="mt-2 flex justify-between border-t border-black/10 pt-2 font-semibold dark:border-white/10"><span>{t("cart.total")}</span><span className="font-mono">{money(order.total)}</span></p>
          </div>
        )}
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/account"><Button>{t("checkout.viewOrder")}</Button></Link>
          <Link href="/products"><Button variant="outline">{t("cart.continue")}</Button></Link>
        </div>
      </div>
    </main>
  );
}
