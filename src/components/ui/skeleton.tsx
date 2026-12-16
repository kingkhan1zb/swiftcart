import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("animate-shimmer rounded-xl bg-neutral-200/70 dark:bg-white/10", className)} {...props} />;
}

export function StoreSkeleton() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-10">
      <Skeleton className="h-10 w-64" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-64 rounded-2xl" />)}
      </div>
    </div>
  );
}
