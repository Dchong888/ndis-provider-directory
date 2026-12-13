import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import slugify from "slugify";

// Creates a new provider listing in PENDING_PAYMENT state.
// The client then calls /api/checkout with the returned id to start Stripe Checkout.
export async function POST(request) {
  const body = await request.json();

  const required = [
    "businessName",
    "abn",
    "contactName",
    "email",
    "phone",
    "description",
    "services",
    "suburb",
    "state",
    "postcode",
    "plan",
  ];
  for (const field of required) {
    if (!body[field] || String(body[field]).trim() === "") {
      return NextResponse.json({ error: `Missing field: ${field}` }, { status: 400 });
    }
  }

  if (!["BASIC", "FEATURED"].includes(body.plan)) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  // Basic ABN sanity check: 11 digits (spaces allowed as typed).
  // This does NOT verify the ABN is real/active — see README for adding
  // a real-time check against the ABN Lookup web service if you want that.
  const abnDigits = String(body.abn).replace(/\s+/g, "");
  if (!/^\d{11}$/.test(abnDigits)) {
    return NextResponse.json(
      { error: "ABN must be 11 digits" },
      { status: 400 }
    );
  }

  const baseSlug = slugify(body.businessName, { lower: true, strict: true });
  let slug = baseSlug;
  let suffix = 1;
  while (await prisma.provider.findUnique({ where: { slug } })) {
    suffix += 1;
    slug = `${baseSlug}-${suffix}`;
  }

  const provider = await prisma.provider.create({
    data: {
      slug,
      businessName: body.businessName,
      abn: abnDigits,
      contactName: body.contactName,
      email: body.email,
      phone: body.phone,
      website: body.website || null,
      description: body.description,
      services: body.services,
      suburb: body.suburb,
      state: body.state,
      postcode: body.postcode,
      ndisRegistered: Boolean(body.ndisRegistered),
      registrationNote: body.registrationNote || null,
      plan: body.plan,
      status: "PENDING_PAYMENT",
    },
  });

  return NextResponse.json({ id: provider.id });
}
