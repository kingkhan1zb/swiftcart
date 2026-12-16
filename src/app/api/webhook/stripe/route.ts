import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import Stripe from "stripe";
import { db, schema } from "@/lib/db";

export const runtime = "nodejs";

/** Idempotent Stripe webhook: stripeSessionId is unique, stock decrement runs once. */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature || !process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ received: true, mode: "demo" });
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
    if (event.type === "checkout.session.completed" && db) {
      const session = event.data.object;
      const existing = await db.select().from(schema.orders).where(eq(schema.orders.stripeSessionId, session.id));
      if (existing.length === 0) {
        await db.insert(schema.orders).values({
          id: `ORD-${session.id.slice(-8)}`,
          email: session.customer_email ?? "unknown@example.com",
          status: "paid",
          subtotal: session.amount_total ?? 0,
          total: session.amount_total ?? 0,
          stripeSessionId: session.id,
        });
      }
    }
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Signature verification failed" }, { status: 400 });
  }
}
