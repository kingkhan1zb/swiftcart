import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function money(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export function stars(rating: number) {
  return "★★★★★".slice(0, Math.round(rating)).padEnd(5, "☆");
}

export function formatDate(ts: number, locale = "en") {
  return new Intl.DateTimeFormat(locale === "ur" ? "ur-PK" : "en-US", { dateStyle: "medium" }).format(new Date(ts));
}
