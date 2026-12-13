import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

// Stripe needs the raw request body to verify the signature, so this route
// must NOT run any JSON body-parsing before reading it. App Router route
// handlers don't auto-parse bodies, so request.text() below is already raw.
export async function POST(request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const providerId = session.metadata?.providerId || session.client_reference_id;
      if (!providerId) break;

      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

      await prisma.provider.update({
        where: { id: providerId },
        data: {
          // Paid, but held for a human to sanity-check before going public.
          // Flip to "ACTIVE" directly here instead if you'd rather auto-publish.
          status: "PENDING_REVIEW",
          stripeCustomerId: session.customer,
          stripeSubscriptionId: session.subscription || null,
          paidUntil: oneYearFromNow,
        },
      });
      break;
    }

    case "invoice.payment_succeeded": {
      const invoice = event.data.object;
      const subscriptionId = invoice.subscription;
      if (!subscriptionId) break;

      const provider = await prisma.provider.findFirst({
        where: { stripeSubscriptionId: subscriptionId },
      });
      if (!provider) break;

      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

      await prisma.provider.update({
        where: { id: provider.id },
        data: {
          paidUntil: oneYearFromNow,
          // If it had expired, renewing payment brings it back for review
          // rather than straight back to ACTIVE.
          status: provider.status === "EXPIRED" ? "PENDING_REVIEW" : provider.status,
        },
      });
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object;
      const provider = await prisma.provider.findFirst({
        where: { stripeSubscriptionId: subscription.id },
      });
      if (!provider) break;

      await prisma.provider.update({
        where: { id: provider.id },
        data: { status: "EXPIRED" },
      });
      break;
    }

    default:
      // Unhandled event types are ignored.
      break;
  }

  return NextResponse.json({ received: true });
}
