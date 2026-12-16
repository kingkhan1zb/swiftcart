import { cn } from "@/lib/utils";

const tones = {
  orange: "border-orange-500/20 bg-orange-500/10 text-orange-700 dark:text-orange-300",
  green: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  amber: "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  red: "border-red-500/20 bg-red-500/10 text-red-700 dark:text-red-300",
  neutral: "border-black/10 bg-black/5 text-neutral-600 dark:border-white/10 dark:bg-white/10 dark:text-neutral-300",
};

export function Badge({ className, tone = "orange", ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium", tones[tone], className)} {...props} />;
}
