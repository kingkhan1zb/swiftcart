import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CancelPage() {
  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      <div className="max-w-md">
        <h1 className="font-display text-3xl font-semibold">Payment cancelled</h1>
        <p className="mt-2 text-sm text-neutral-500">Your cart is still saved. You can check out whenever you&apos;re ready.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/cart"><Button>Back to cart</Button></Link>
          <Link href="/products"><Button variant="outline">Keep shopping</Button></Link>
        </div>
      </div>
    </main>
  );
}
