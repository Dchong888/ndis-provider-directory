import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { PLANS } from "@/lib/plans";

export async function POST(request) {
  const { providerId } = await request.json();

  if (!providerId) {
    return NextResponse.json({ error: "Missing providerId" }, { status: 400 });
  }

  const provider = await prisma.provider.findUnique({ where: { id: providerId } });
  if (!provider) {
    return NextResponse.json({ error: "Provider not found" }, { status: 404 });
  }

  const plan = PLANS[provider.plan];
  const priceId = process.env[plan.priceEnvKey];
  if (!priceId) {
    return NextResponse.json(
      { error: `Missing env var ${plan.priceEnvKey} — set it to a Stripe Price ID` },
      { status: 500 }
    );
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "subscription", // yearly recurring listing fee; use "payment" instead for a one-off fee
    line_items: [{ price: priceId, quantity: 1 }],
    customer_email: provider.email,
    client_reference_id: provider.id,
    metadata: { providerId: provider.id },
    subscription_data: {
      metadata: { providerId: provider.id },
    },
    success_url: `${siteUrl}/list-your-business/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}/list-your-business?cancelled=1`,
  });

  await prisma.provider.update({
    where: { id: provider.id },
    data: { stripeSessionId: session.id },
  });

  return NextResponse.json({ url: session.url });
}
