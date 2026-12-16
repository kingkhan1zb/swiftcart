"use client";

import { ThemeProvider } from "@/lib/theme";
import { LocaleProvider } from "@/lib/i18n/provider";
import { ShopProvider } from "@/lib/shop-store";
import { ToastProvider } from "./ui/toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <ToastProvider>
          <ShopProvider>{children}</ShopProvider>
        </ToastProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}
