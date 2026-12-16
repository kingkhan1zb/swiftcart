"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { useI18n } from "@/lib/i18n/provider";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { checkoutSchema } from "@/lib/validation";
import { money } from "@/lib/utils";

export default function CheckoutPage() {
  const { cart, products, totals, customer, placeOrder } = useShop();
  const { t } = useI18n();
  const { toast } = useToast();
  const router = useRouter();
  const [form, setForm] = useState({ email: customer?.email ?? "", name: customer?.name ?? "", address: "", city: "", country: "United States" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const detailed = cart.flatMap((i) => {
    const p = products.find((x) => x.id === i.productId);
    return p ? [{ ...i, product: p }] : [];
  });

  if (detailed.length === 0) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-md px-5 py-24 text-center">
          <p className="text-neutral-500">{t("cart.empty")}</p>
          <Link href="/products" className="mt-4 inline-block"><Button variant="outline">{t("cart.continue")}</Button></Link>
        </main>
      </>
    );
  }

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    const parsed = checkoutSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    setBusy(true);
    const res = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: form.email, amount: totals.total }) });
    const data = (await res.json()) as { url?: string };
    if (data.url) { window.location.assign(data.url); return; }
    const id = placeOrder(form.email, form.name);
    toast(`Payment received (test) · ${id}`, "success");
    router.push(`/success?order=${id}`);
  }

  const fields: Array<{ name: keyof typeof form; label: string; type?: string; autoComplete?: string }> = [
    { name: "email", label: t("checkout.email"), type: "email", autoComplete: "email" },
    { name: "name", label: t("checkout.name"), autoComplete: "name" },
    { name: "address", label: t("checkout.address"), autoComplete: "street-address" },
    { name: "city", label: t("checkout.city"), autoComplete: "address-level2" },
    { name: "country", label: t("checkout.country"), autoComplete: "country-name" },
  ];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1000px] px-5 py-10">
        <h1 className="font-display text-4xl font-semibold">{t("checkout.title")}</h1>
        <p className="mt-1 text-sm text-neutral-500">{t("checkout.sub")}</p>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <form onSubmit={pay} className="space-y-4">
            {fields.map((f) => (
              <div key={f.name}>
                <Label htmlFor={`co-${f.name}`}>{f.label}</Label>
                <Input id={`co-${f.name}`} type={f.type ?? "text"} autoComplete={f.autoComplete} value={form[f.name]} onChange={(e) => setForm((v) => ({ ...v, [f.name]: e.target.value }))} aria-invalid={Boolean(errors[f.name])} />
                {errors[f.name] && <p className="mt-1 text-xs text-red-500">{errors[f.name]}</p>}
              </div>
            ))}
            <div className="rounded-xl border border-dashed border-black/15 p-4 text-xs text-neutral-500 dark:border-white/15">
              <p className="font-medium text-neutral-700 dark:text-neutral-200">Test payment</p>
              <p className="mt-1">Stripe runs in test mode: card 4242 4242 4242 4242. No real charge is made.</p>
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={busy}><Lock className="h-4 w-4" />{busy ? t("common.loading") : t("checkout.pay")} · {money(totals.total)}</Button>
          </form>

          <aside className="h-fit rounded-2xl border border-black/[.08] p-6 dark:border-white/[.08]">
            <h2 className="font-medium">Order summary</h2>
            <ul className="mt-4 space-y-3">
              {detailed.map((i) => (
                <li key={i.key} className="flex items-center gap-3 text-sm">
                  <div className="h-12 w-10 shrink-0 rounded-lg" style={{ background: `linear-gradient(135deg, ${i.product.gradient[0]}, ${i.product.gradient[1]})` }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate">{i.product.name}</p>
                    <p className="font-mono text-[11px] text-neutral-400">×{i.qty} · {i.size}</p>
                  </div>
                  <span className="font-mono text-xs">{money(i.product.price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1.5 border-t border-black/[.06] pt-4 text-sm dark:border-white/[.06]">
              <div className="flex justify-between"><dt>{t("cart.subtotal")}</dt><dd className="font-mono">{money(totals.subtotal)}</dd></div>
              <div className="flex justify-between text-emerald-600"><dt>{t("cart.discount")}</dt><dd className="font-mono">−{money(totals.discount)}</dd></div>
              <div className="flex justify-between font-semibold"><dt>{t("cart.total")}</dt><dd className="font-mono">{money(totals.total)}</dd></div>
            </dl>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
