"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { useI18n } from "@/lib/i18n/provider";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";
import { CATEGORIES } from "@/lib/catalog";
import { filterProducts, paginate, type CatalogFilter } from "@/lib/shop-logic";
import { money } from "@/lib/utils";

const PER_PAGE = 8;

export default function ProductsPage() {
  const { products, ready } = useShop();
  const { t } = useI18n();
  const [filter, setFilter] = useState<CatalogFilter>({ category: "all", sort: "new" });
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFilter((f) => ({
      ...f,
      category: params.get("category") ?? "all",
      sort: (params.get("sort") as CatalogFilter["sort"]) ?? "new",
    }));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => { setFilter((f) => ({ ...f, search })); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const filtered = useMemo(() => filterProducts(products, filter), [products, filter]);
  const paged = paginate(filtered, page, PER_PAGE);
  const allColors = Array.from(new Set(products.flatMap((p) => p.colors)));
  const allSizes = Array.from(new Set(products.flatMap((p) => p.sizes)));

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-5 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-semibold">{t("catalog.title")}</h1>
            <p className="mt-1 text-sm text-neutral-500">{filtered.length} items</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("catalog.search")} className="w-56 ps-9" aria-label={t("catalog.search")} />
            </div>
            <Select value={filter.sort} onChange={(e) => setFilter((f) => ({ ...f, sort: e.target.value as CatalogFilter["sort"] }))} className="w-48" aria-label={t("catalog.sort")}>
              <option value="new">{t("catalog.sort.new")}</option>
              <option value="price-asc">{t("catalog.sort.priceAsc")}</option>
              <option value="price-desc">{t("catalog.sort.priceDesc")}</option>
              <option value="rating">{t("catalog.sort.rating")}</option>
            </Select>
            <Button variant="outline" onClick={() => setShowFilters((v) => !v)} className="lg:hidden"><SlidersHorizontal className="h-4 w-4" />{t("catalog.filters")}</Button>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
          <aside className={`${showFilters ? "block" : "hidden"} lg:block`}>
            <div className="space-y-6 rounded-2xl border border-black/[.08] p-5 dark:border-white/[.08]">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-400">{t("catalog.category")}</p>
                <div className="space-y-1">
                  {["all", ...CATEGORIES].map((c) => (
                    <button key={c} onClick={() => { setFilter((f) => ({ ...f, category: c })); setPage(1); }} className={`block w-full rounded-lg px-2 py-1 text-start text-sm capitalize ${filter.category === c ? "bg-orange-500/10 font-medium text-orange-600" : "text-neutral-600 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/5"}`}>
                      {c === "all" ? t("catalog.all") : c}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-400">{t("catalog.price")}</p>
                <div className="flex items-center gap-2">
                  <Input type="number" placeholder="Min" className="h-8 text-xs" onChange={(e) => setFilter((f) => ({ ...f, min: e.target.value ? Number(e.target.value) * 100 : undefined }))} aria-label="Minimum price" />
                  <Input type="number" placeholder="Max" className="h-8 text-xs" onChange={(e) => setFilter((f) => ({ ...f, max: e.target.value ? Number(e.target.value) * 100 : undefined }))} aria-label="Maximum price" />
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-400">{t("catalog.color")}</p>
                <div className="flex flex-wrap gap-2">
                  {allColors.map((c) => {
                    const active = filter.colors?.includes(c);
                    return (
                      <button key={c} onClick={() => { setFilter((f) => ({ ...f, colors: active ? f.colors?.filter((x) => x !== c) : [...(f.colors ?? []), c] })); setPage(1); }} aria-label={`Color ${c}`} className={`h-7 w-7 rounded-full border-2 transition ${active ? "border-orange-500 scale-110" : "border-transparent"}`} style={{ background: c }} />
                    );
                  })}
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-400">{t("catalog.size")}</p>
                <div className="flex flex-wrap gap-1.5">
                  {["all", ...allSizes].map((s) => (
                    <button key={s} onClick={() => { setFilter((f) => ({ ...f, size: s })); setPage(1); }} className={`rounded-lg border px-2 py-1 text-xs ${(filter.size ?? "all") === s ? "border-orange-500 text-orange-600" : "border-black/10 text-neutral-500 dark:border-white/15"}`}>{s}</button>
                  ))}
                </div>
              </div>
              <button onClick={() => { setFilter({ category: "all", sort: "new" }); setSearch(""); }} className="flex items-center gap-1 text-xs text-neutral-400 hover:text-orange-600"><X className="h-3 w-3" />{t("catalog.clear")}</button>
            </div>
          </aside>

          <div>
            {ready && paged.items.length === 0 && (
              <div className="grid place-items-center rounded-2xl border border-dashed border-black/15 py-24 text-sm text-neutral-500 dark:border-white/15">{t("catalog.empty")}</div>
            )}
            <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
              {paged.items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
            <div className="mt-10 flex items-center justify-center gap-3">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>{t("catalog.prev")}</Button>
              <span className="font-mono text-xs text-neutral-500">{page} / {paged.pages}</span>
              <Button variant="outline" size="sm" disabled={page >= paged.pages} onClick={() => setPage((p) => p + 1)}>{t("catalog.next")}</Button>
            </div>
            <p className="mt-6 text-center text-xs text-neutral-400">Prices from {products.length ? money(Math.min(...products.map((p) => p.price))) : "$0"}</p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
