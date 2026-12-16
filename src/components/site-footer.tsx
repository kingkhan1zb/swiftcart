"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/provider";

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-black/[.06] py-12 text-sm text-neutral-500 dark:border-white/[.06] dark:text-neutral-400">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-5 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <p className="font-display text-xl text-[var(--text)]">SwiftCart</p>
          <p className="mt-2 max-w-xs text-xs">Considered goods for everyday life. Small batches, honest materials.</p>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{t("footer.help")}</p>
          <Link href="/account" className="block hover:text-orange-600">{t("nav.account")}</Link>
          <Link href="/products" className="block hover:text-orange-600">{t("nav.shop")}</Link>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{t("footer.shipping")}</p>
          <span className="block">2-5 business days</span>
          <span className="block">Free over $75</span>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{t("footer.returns")}</p>
          <span className="block">30-day returns</span>
          <span className="block">Test mode payments</span>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-[1200px] flex-col gap-2 border-t border-black/[.06] px-5 pt-6 text-xs sm:flex-row sm:justify-between dark:border-white/[.06]">
        <span>© {new Date().getFullYear()} SwiftCart. {t("footer.rights")}</span>
        <a href="https://github.com/kingkhan1zb/swiftcart" className="hover:text-orange-600">GitHub</a>
      </div>
    </footer>
  );
}
