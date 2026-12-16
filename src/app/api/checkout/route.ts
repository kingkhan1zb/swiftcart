import { NextResponse } from "next/server";
import Stripe from "stripe";
import { z } from "zod";

const schema = z.object({ email: z.email(), amount: z.number().int().min(50).max(10_000_000) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid checkout" }, { status: 400 });

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return NextResponse.json({ mode: "demo" });

  const stripe = new Stripe(key);
  const origin = process.env.NEXT_PUBLIC_APP_URL ?? request.headers.get("origin") ?? "http://localhost:3000";
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: parsed.data.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: parsed.data.amount,
          product_data: { name: "SwiftCart order" },
        },
      },
    ],
    success_url: `${origin}/success`,
    cancel_url: `${origin}/cancel`,
  });
  return NextResponse.json({ mode: "stripe", url: session.url });
}
