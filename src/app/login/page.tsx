"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { useShop } from "@/lib/shop-store";
import { useI18n } from "@/lib/i18n/provider";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default function LoginPage() {
  const { login, demoLogin } = useShop();
  const { t } = useI18n();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  return (
    <main className="grid min-h-screen place-items-center px-5">
      <div className="w-full max-w-sm rounded-2xl border border-black/[.08] bg-white/80 p-7 dark:border-white/[.08] dark:bg-[#141416]/80">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#F97316] text-white"><ShoppingBag className="h-5 w-5" /></div>
        <h1 className="font-display mt-5 text-2xl font-semibold">{t("auth.title")}</h1>
        <form
          onSubmit={(e) => { e.preventDefault(); login(name.trim() || "Shopper", email.trim()); router.push("/account"); }}
          className="mt-6 space-y-4"
        >
          <div><Label htmlFor="a-name">{t("auth.name")}</Label><Input id="a-name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} /></div>
          <div><Label htmlFor="a-email">{t("auth.email")}</Label><Input id="a-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <Button type="submit" className="w-full">{t("auth.submit")}</Button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-neutral-400"><span className="h-px flex-1 bg-black/10 dark:bg-white/10" />or<span className="h-px flex-1 bg-black/10 dark:bg-white/10" /></div>
        <Button variant="outline" className="w-full" onClick={() => { demoLogin(); router.push("/admin"); }}>{t("auth.demo")}</Button>
        <p className="mt-4 text-center text-[11px] text-neutral-400">{t("auth.adminHint")}</p>
      </div>
    </main>
  );
}
