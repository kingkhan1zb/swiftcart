"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BarChart3, Boxes, DollarSign, Package, Plus, ShoppingBag, Tag, Trash2, TriangleAlert } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { useI18n } from "@/lib/i18n/provider";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CATEGORIES } from "@/lib/catalog";
import { couponSchema, productSchema } from "@/lib/validation";
import { formatDate, money, uid } from "@/lib/utils";
import type { Order, Product } from "@/lib/types";

type Tab = "overview" | "products" | "orders" | "coupons";

export default function AdminPage() {
  const { isAdmin, products, orders, coupons, saveProduct, deleteProduct, updateOrderStatus, createCoupon } = useShop();
  const { t, locale } = useI18n();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("overview");
  const [editing, setEditing] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);

  const revenue = orders.filter((o) => o.status !== "cancelled").reduce((n, o) => n + o.total, 0);
  const top = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of orders) for (const i of o.items) counts.set(i.name, (counts.get(i.name) ?? 0) + i.qty);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [orders]);
  const lowStock = products.filter((p) => p.stock <= 5).slice(0, 6);

  if (!isAdmin) {
    return (
      <>
        <SiteHeader />
        <main className="grid min-h-[55vh] place-items-center px-5 text-center">
          <div>
            <Lockish />
            <p className="mt-4 max-w-sm text-neutral-500">{t("admin.noAccess")}</p>
            <Link href="/login" className="mt-5 inline-block"><Button>{t("nav.login")}</Button></Link>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  const tabs: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
    { id: "overview", label: t("admin.overview"), icon: <BarChart3 className="h-4 w-4" /> },
    { id: "products", label: t("admin.products"), icon: <Boxes className="h-4 w-4" /> },
    { id: "orders", label: t("admin.orders"), icon: <ShoppingBag className="h-4 w-4" /> },
    { id: "coupons", label: t("admin.coupons"), icon: <Tag className="h-4 w-4" /> },
  ];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-5 py-10">
        <h1 className="font-display text-4xl font-semibold">{t("admin.title")}</h1>
        <div className="mt-6 flex flex-wrap gap-1.5 border-b border-black/[.06] pb-3 dark:border-white/[.06]">
          {tabs.map((x) => (
            <button key={x.id} onClick={() => setTab(x.id)} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm transition ${tab === x.id ? "bg-[#F97316] text-white" : "text-neutral-600 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/10"}`}>
              {x.icon}{x.label}
            </button>
          ))}
        </div>

        {tab === "overview" && (
          <div className="mt-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: t("admin.revenue"), value: money(revenue), icon: <DollarSign className="h-4 w-4" /> },
                { label: t("admin.orderCount"), value: String(orders.length), icon: <ShoppingBag className="h-4 w-4" /> },
                { label: t("admin.products"), value: String(products.length), icon: <Package className="h-4 w-4" /> },
                { label: t("admin.coupons"), value: String(coupons.length), icon: <Tag className="h-4 w-4" /> },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-black/[.08] p-5 dark:border-white/[.08]">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span className="text-xs font-medium uppercase tracking-wide">{s.label}</span>{s.icon}
                  </div>
                  <p className="font-display mt-2 text-2xl font-semibold">{s.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <section className="rounded-2xl border border-black/[.08] p-6 dark:border-white/[.08]">
                <h2 className="font-medium">{t("admin.top")}</h2>
                <ul className="mt-4 space-y-3">
                  {top.map(([name, qty], i) => (
                    <li key={name} className="flex items-center gap-3 text-sm">
                      <span className="font-mono text-xs text-neutral-400">{i + 1}</span>
                      <span className="min-w-0 flex-1 truncate">{name}</span>
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                        <div className="h-full rounded-full bg-[#F97316]" style={{ width: `${(qty / (top[0]?.[1] ?? 1)) * 100}%` }} />
                      </div>
                      <span className="font-mono text-xs">{qty}</span>
                    </li>
                  ))}
                  {top.length === 0 && <li className="text-sm text-neutral-400">No sales yet.</li>}
                </ul>
              </section>
              <section className="rounded-2xl border border-black/[.08] p-6 dark:border-white/[.08]">
                <h2 className="flex items-center gap-2 font-medium"><TriangleAlert className="h-4 w-4 text-amber-500" />{t("admin.lowStock")}</h2>
                <ul className="mt-4 space-y-2.5">
                  {lowStock.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 text-sm">
                      <div className="h-8 w-7 rounded-md" style={{ background: `linear-gradient(135deg, ${p.gradient[0]}, ${p.gradient[1]})` }} />
                      <span className="min-w-0 flex-1 truncate">{p.name}</span>
                      <Badge tone={p.stock === 0 ? "red" : "amber"}>{p.stock} left</Badge>
                    </li>
                  ))}
                  {lowStock.length === 0 && <li className="text-sm text-neutral-400">All stocked up.</li>}
                </ul>
              </section>
            </div>
          </div>
        )}

        {tab === "products" && (
          <div className="mt-6">
            <div className="flex justify-end">
              <Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="h-4 w-4" />{t("admin.newProduct")}</Button>
            </div>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-black/[.08] dark:border-white/[.08]">
              <table className="w-full text-sm">
                <thead className="text-xs uppercase tracking-wide text-neutral-400">
                  <tr className="border-b border-black/[.06] dark:border-white/[.08]">
                    <th className="px-4 py-3 text-start font-medium">Product</th>
                    <th className="px-4 py-3 text-start font-medium">{t("catalog.category")}</th>
                    <th className="px-4 py-3 text-start font-medium">{t("catalog.price")}</th>
                    <th className="px-4 py-3 text-start font-medium">Stock</th>
                    <th className="px-4 py-3 text-end font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b border-black/[.04] last:border-0 dark:border-white/[.04]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-8 rounded-md" style={{ background: `linear-gradient(135deg, ${p.gradient[0]}, ${p.gradient[1]})` }} />
                          <span className="font-medium">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 capitalize text-neutral-500">{p.category}</td>
                      <td className="px-4 py-3 font-mono">{money(p.price)}</td>
                      <td className="px-4 py-3"><Badge tone={p.stock === 0 ? "red" : p.stock <= 5 ? "amber" : "green"}>{p.stock}</Badge></td>
                      <td className="px-4 py-3 text-end">
                        <button onClick={() => { setEditing(p); setOpen(true); }} className="me-3 text-xs text-neutral-400 hover:text-orange-600">{t("admin.edit")}</button>
                        <button onClick={() => { deleteProduct(p.id); toast("Product deleted", "info"); }} aria-label={`Delete ${p.name}`} className="text-neutral-400 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-black/[.08] dark:border-white/[.08]">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase tracking-wide text-neutral-400">
                <tr className="border-b border-black/[.06] dark:border-white/[.08]">
                  <th className="px-4 py-3 text-start font-medium">Order</th>
                  <th className="px-4 py-3 text-start font-medium">Customer</th>
                  <th className="px-4 py-3 text-start font-medium">Items</th>
                  <th className="px-4 py-3 text-start font-medium">Total</th>
                  <th className="px-4 py-3 text-start font-medium">{t("admin.status")}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-black/[.04] last:border-0 dark:border-white/[.04]">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs">{o.id}</p>
                      <p className="font-mono text-[10px] text-neutral-400">{formatDate(o.createdAt, locale)}</p>
                    </td>
                    <td className="px-4 py-3 text-neutral-500">{o.email}</td>
                    <td className="px-4 py-3">{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                    <td className="px-4 py-3 font-mono">{money(o.total)}</td>
                    <td className="px-4 py-3">
                      <Select value={o.status} onChange={(e) => { updateOrderStatus(o.id, e.target.value as Order["status"]); toast(`${o.id} → ${e.target.value}`, "success"); }} className="h-8 w-32 py-1 text-xs" aria-label={`Status for ${o.id}`}>
                        {["paid", "shipped", "delivered", "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "coupons" && <CouponsPanel onCreate={createCoupon} toast={toast} t={t} />}
      </main>
      <SiteFooter />

      <ProductModal
        open={open}
        initial={editing}
        onClose={() => setOpen(false)}
        onSave={(p) => { saveProduct(p); setOpen(false); toast("Product saved", "success"); }}
        t={t}
        toast={toast}
      />
    </>
  );
}

function Lockish() {
  return <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-amber-500/10 text-amber-500"><Package className="h-6 w-6" /></div>;
}

function CouponsPanel({ onCreate, toast, t }: { onCreate: (c: { code: string; kind: "percent" | "fixed"; value: number; expiresAt: number; usageLimit: number; used: number }) => void; toast: (m: string, k?: "success" | "error" | "info") => void; t: (k: string) => string }) {
  const { coupons } = useShop();
  const [code, setCode] = useState("");
  const [kind, setKind] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState("10");
  const [limit, setLimit] = useState("50");
  const [now] = useState(() => Date.now());

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = couponSchema.safeParse({ code, kind, value: Number(value), usageLimit: Number(limit) });
    if (!parsed.success) { toast(parsed.error.issues[0]?.message ?? "Invalid coupon", "error"); return; }
    onCreate({ ...parsed.data, expiresAt: Date.now() + 30 * 86_400_000, used: 0 });
    setCode("");
    toast("Coupon created", "success");
  }

  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.4fr]">
      <form onSubmit={submit} className="h-fit space-y-3 rounded-2xl border border-black/[.08] p-6 dark:border-white/[.08]">
        <h2 className="font-medium">{t("admin.newCoupon")}</h2>
        <div><Label htmlFor="c-code">{t("admin.code")}</Label><Input id="c-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="SPRING15" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="c-kind">Type</Label>
            <Select id="c-kind" value={kind} onChange={(e) => setKind(e.target.value as "percent" | "fixed")}>
              <option value="percent">percent</option>
              <option value="fixed">fixed (cents)</option>
            </Select>
          </div>
          <div><Label htmlFor="c-value">{t("admin.value")}</Label><Input id="c-value" type="number" value={value} onChange={(e) => setValue(e.target.value)} /></div>
        </div>
        <div><Label htmlFor="c-limit">{t("admin.limit")}</Label><Input id="c-limit" type="number" value={limit} onChange={(e) => setLimit(e.target.value)} /></div>
        <Button type="submit" className="w-full"><Plus className="h-4 w-4" />{t("admin.newCoupon")}</Button>
      </form>
      <div className="overflow-hidden rounded-2xl border border-black/[.08] dark:border-white/[.08]">
        <table className="w-full text-sm">
          <thead className="text-xs uppercase tracking-wide text-neutral-400">
            <tr className="border-b border-black/[.06] dark:border-white/[.08]">
              <th className="px-4 py-3 text-start font-medium">{t("admin.code")}</th>
              <th className="px-4 py-3 text-start font-medium">{t("admin.value")}</th>
              <th className="px-4 py-3 text-start font-medium">{t("admin.used")}</th>
              <th className="px-4 py-3 text-start font-medium">Expires</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.code} className="border-b border-black/[.04] last:border-0 dark:border-white/[.04]">
                <td className="px-4 py-3 font-mono text-xs">{c.code}</td>
                <td className="px-4 py-3">{c.kind === "percent" ? `${c.value}%` : money(c.value)}</td>
                <td className="px-4 py-3 font-mono text-xs">{c.used}/{c.usageLimit}</td>
                <td className="px-4 py-3"><Badge tone={c.expiresAt < now ? "red" : "green"}>{c.expiresAt < now ? "expired" : formatDate(c.expiresAt)}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ProductModal({ open, initial, onClose, onSave, t, toast }: { open: boolean; initial: Product | null; onClose: () => void; onSave: (p: Product) => void; t: (k: string) => string; toast: (m: string, k?: "success" | "error" | "info") => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState<Product["category"]>(initial?.category ?? "apparel");
  const [price, setPrice] = useState(String((initial?.price ?? 5000) / 100));
  const [stock, setStock] = useState(String(initial?.stock ?? 10));
  const [description, setDescription] = useState(initial?.description ?? "");

  const seed = initial;
  const resetKey = `${open}-${seed?.id ?? "new"}`;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = productSchema.safeParse({ name, category, price: Math.round(Number(price) * 100), stock: Number(stock), description });
    if (!parsed.success) { toast(parsed.error.issues[0]?.message ?? "Invalid product", "error"); return; }
    const existing = initial;
    onSave({
      id: existing?.id ?? uid("p"),
      name: parsed.data.name,
      category: parsed.data.category,
      price: parsed.data.price,
      stock: parsed.data.stock,
      description: parsed.data.description,
      colors: existing?.colors ?? ["#111827", "#F5F5F4"],
      sizes: existing?.sizes ?? ["One size"],
      rating: existing?.rating ?? 4.5,
      reviewCount: existing?.reviewCount ?? 0,
      gradient: existing?.gradient ?? ["#FDBA74", "#F97316"],
      createdAt: existing?.createdAt ?? Date.now(),
      compareAt: existing?.compareAt,
      featured: existing?.featured,
    });
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? t("admin.edit") : t("admin.newProduct")}>
      <form key={resetKey} onSubmit={submit} className="space-y-4">
        <div><Label htmlFor="p-name">Name</Label><Input id="p-name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="p-cat">{t("catalog.category")}</Label>
            <Select id="p-cat" value={category} onChange={(e) => setCategory(e.target.value as Product["category"])}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </div>
          <div><Label htmlFor="p-price">Price (USD)</Label><Input id="p-price" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
        </div>
        <div><Label htmlFor="p-stock">Stock</Label><Input id="p-stock" type="number" value={stock} onChange={(e) => setStock(e.target.value)} /></div>
        <div><Label htmlFor="p-desc">Description</Label><Textarea id="p-desc" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>{t("admin.cancel")}</Button>
          <Button type="submit">{t("admin.save")}</Button>
        </div>
      </form>
    </Modal>
  );
}
