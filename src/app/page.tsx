"use client";

import Link from "next/link";
import { ArrowRight, Truck, ShieldCheck, Sparkles } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { useI18n } from "@/lib/i18n/provider";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";

export default function HomePage() {
  const { products, ready } = useShop();
  const { t } = useI18n();
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const latest = [...products].sort((a, b) => b.createdAt - a.createdAt).slice(0, 8);

  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden border-b border-black/[.06] dark:border-white/[.06]">
          <div className="absolute inset-0 animate-kenburns bg-[radial-gradient(55%_60%_at_25%_30%,rgba(249,115,22,.35),transparent_70%),radial-gradient(45%_50%_at_80%_25%,rgba(236,72,153,.22),transparent_70%),radial-gradient(50%_45%_at_60%_90%,rgba(234,179,8,.2),transparent_70%)]" aria-hidden />
          <div className="relative mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-24 md:grid-cols-2 md:py-32">
            <div className="animate-fade-up">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-orange-600 dark:text-orange-300">{t("hero.kicker")}</p>
              <h1 className="font-display mt-5 text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">{t("hero.title")}</h1>
              <p className="mt-6 max-w-md text-neutral-600 dark:text-neutral-300">{t("hero.sub")}</p>
              <Link href="/products" className="mt-8 inline-block"><Button size="lg">{t("hero.cta")}<ArrowRight className="h-4 w-4" /></Button></Link>
            </div>
            <div className="animate-fade-up relative mx-auto aspect-square w-full max-w-md rounded-[2rem] p-3 [animation-delay:120ms]" style={{ background: "linear-gradient(135deg,#FDBA74,#F97316 45%,#7C3AED)" }}>
              <div className="grid h-full place-items-center rounded-[1.6rem] bg-white/85 backdrop-blur dark:bg-[#0a0a0b]/85">
                <div className="text-center">
                  <p className="font-display text-5xl font-semibold text-orange-600">AW26</p>
                  <p className="mt-2 font-mono text-xs uppercase tracking-[0.3em] text-neutral-400">New collection</p>
                  <p className="mt-6 max-w-[14rem] text-sm text-neutral-500">Twenty pieces, made in small batches.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 py-16">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl font-semibold">{t("home.featured")}</h2>
            <Link href="/products" className="text-sm text-orange-600 hover:underline">View all</Link>
          </div>
          <div className="mt-8 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {ready && featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </section>

        <section className="border-y border-black/[.06] bg-[#0a0a0b] py-14 text-white dark:border-white/[.06]">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-6 px-5 text-center sm:flex-row sm:justify-between sm:text-start">
            <div>
              <h2 className="font-display text-3xl font-semibold">{t("home.promo")}</h2>
              <p className="mt-1.5 text-sm text-white/60">{t("announce")}</p>
            </div>
            <Link href="/login"><Button variant="outline" className="border-white/30 text-white hover:bg-white/10">{t("home.promo.cta")}</Button></Link>
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 py-16">
          <h2 className="font-display text-3xl font-semibold">{t("home.new")}</h2>
          <div className="mt-8 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {ready && latest.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </section>

        <section className="mx-auto grid max-w-[1200px] gap-4 px-5 pb-16 sm:grid-cols-3">
          {[
            { icon: <Truck className="h-5 w-5" />, title: "Fast shipping", body: "Free over $75, 2-5 days." },
            { icon: <ShieldCheck className="h-5 w-5" />, title: "Secure checkout", body: "Stripe test mode, no real charge." },
            { icon: <Sparkles className="h-5 w-5" />, title: "Small batches", body: "Made responsibly, restocked slowly." },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border border-black/[.08] p-6 dark:border-white/[.08]">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-300">{f.icon}</div>
              <h3 className="mt-4 font-medium">{f.title}</h3>
              <p className="mt-1 text-sm text-neutral-500">{f.body}</p>
            </div>
          ))}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
