# NDIS Provider Directory

A paid-listing directory for NDIS providers: businesses pay a fee (via Stripe) to
appear in a searchable public directory. Built with Next.js 14 (App Router),
Prisma, and Stripe Checkout.

## How it works

1. A business fills in the "List your business" form.
2. A `Provider` row is created with status `PENDING_PAYMENT`.
3. They're sent to Stripe Checkout to pay the listing fee (yearly subscription by default).
4. On successful payment, Stripe calls your webhook, which flips the listing to
   `PENDING_REVIEW` (paid, but held back from public view).
5. You approve it in `/admin`, which flips it to `ACTIVE` — now it shows on the
   public directory.
6. Stripe auto-renews the subscription yearly; a cancelled/failed subscription
   flips the listing to `EXPIRED`.

## Local setup

```bash
npm install
cp .env.example .env     # then fill in real values, see below
npm run db:push          # creates dev.db (SQLite) from the Prisma schema
npm run dev              # http://localhost:3000
```

### Stripe setup (test mode first)

1. Create a free Stripe account if you don't have one: https://dashboard.stripe.com
2. Dashboard → Products → add two products: "Basic Listing" and "Featured
   Listing". For each, add a **recurring, yearly** price. Copy each price's ID
   (`price_...`) into `.env` as `STRIPE_PRICE_BASIC` / `STRIPE_PRICE_FEATURED`.
3. Dashboard → Developers → API keys → copy your **test** secret key into
   `STRIPE_SECRET_KEY`.
4. Install the Stripe CLI (`brew install stripe/stripe-cli/stripe` or see
   https://stripe.com/docs/stripe-cli) and run, in a second terminal:
   ```bash
   stripe login
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   This prints a `whsec_...` value — put that in `STRIPE_WEBHOOK_SECRET`.
5. Use Stripe's test card `4242 4242 4242 4242`, any future expiry, any CVC,
   to pay through the flow end to end locally.

Only switch `STRIPE_SECRET_KEY` to a **live** key (and create a new live
webhook in the Stripe dashboard pointing at your real domain, with its own
`whsec_...`) once you've tested the whole flow in test mode.

## Deploying

The simplest path is **Vercel** (same company as Next.js, free tier is fine
to start):

1. Push this folder to a GitHub repo.
2. In Vercel: New Project → import that repo.
3. **Switch the database before deploying** — SQLite (the local dev default)
   doesn't persist on serverless hosting. Add a Postgres database (Vercel
   Postgres, or a free tier on Supabase/Neon both work well), then:
   - In `prisma/schema.prisma`, change `provider = "sqlite"` to
     `provider = "postgresql"`.
   - Set `DATABASE_URL` in Vercel's environment variables to the Postgres
     connection string.
   - Run `npx prisma db push` once (locally, pointed at the production
     `DATABASE_URL`, or via Vercel's build step) to create the tables.
4. Add all the other `.env` variables as Vercel environment variables
   (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_BASIC`,
   `STRIPE_PRICE_FEATURED`, `NEXT_PUBLIC_SITE_URL` = your real domain,
   `ADMIN_PASSWORD`).
5. In Stripe (live mode) → Developers → Webhooks → add an endpoint pointing
   at `https://yourdomain.com/api/webhooks/stripe`, listening for at least:
   `checkout.session.completed`, `invoice.payment_succeeded`,
   `customer.subscription.deleted`. Copy its signing secret into
   `STRIPE_WEBHOOK_SECRET` on Vercel.
6. Point your domain at Vercel (Vercel → Domains) and redeploy.

## Pricing & copy

Edit `lib/plans.js` for the two plan names/descriptions/feature bullets shown
on the submission page. The `displayPrice` field there is cosmetic text only
— the actual amount charged is whatever you set on the Price in Stripe, so
keep the two in sync by hand.

## Admin panel

`/admin` is gated by a single shared password (`ADMIN_PASSWORD` in `.env`).
Fine for one operator. If more than one person needs access, or you want
proper audit logging of who approved what, replace `lib/adminAuth.js` with
real auth (e.g. [NextAuth](https://authjs.dev)) — see the comment at the top
of that file.

## Compliance — read this before taking real payments

This is general information, not legal advice. Worth getting a quick check
from a solicitor familiar with Australian Consumer Law / NDIS before going
live, especially once real money is involved.

- **Paid-placement disclosure.** Under the Australian Consumer Law (misleading
  or deceptive conduct provisions), presenting a paid listing as if it were
  independent/organic content or a ranking by merit is a real risk. This
  build already shows a disclosure in the footer and flags "Featured"
  placements as paid — keep that visible, don't bury it.
- **No implied NDIS/NDIA endorsement.** A directory like this is not an
  official NDIS product and must not suggest it is. Avoid names, logos, or
  copy that could make a reasonable person think the NDIA or the NDIS
  Quality and Safeguards Commission endorses or runs the site.
- **Registration status is self-reported, not verified.** The build marks
  "NDIS registered" as self-declared on both the public listing and the
  submission form, and links to the real
  [NDIS Commission provider register](https://www.ndiscommission.gov.au/providers/provider-register)
  so visitors can check independently. Don't remove that caveat — letting an
  unregistered provider appear as registered (even by omission) creates real
  liability for you, not just them.
- **ABN collection.** The submission form does a basic 11-digit format check
  only — it does **not** verify the ABN is real, active, or matches the
  business name. If you want real verification, the free
  [ABN Lookup web service](https://abr.business.gov.au/Tools/WebServices)
  can do this server-side; it's a straightforward addition to
  `app/api/providers/route.js` if you want it later.
- **Privacy.** You're collecting personal and business information
  (contact names, emails, phone numbers, ABNs). If your turnover exceeds the
  Privacy Act's small-business threshold (currently $3M/yr) — or even if it
  doesn't, as good practice — have a privacy policy page describing what you
  collect and why, and keep the data reasonably secured.
- **GST.** If your own turnover (directory fees you collect) exceeds $75,000
  AUD/yr, you need to register for GST and your Stripe prices should include
  it or you should charge it as a separate line item — check with your
  accountant on how you've set up the Stripe prices.
- **Refunds/cancellations.** Decide and publish a clear policy (e.g. no
  refund once a listing is approved and live, pro-rata refund if you reject
  a submission) before you take payment — Stripe subscriptions renew
  automatically, so make it easy for businesses to see how to cancel.

## What's deliberately left simple (so you can extend it)

- Services are stored as a comma-separated string, not a proper many-to-many
  table — fine for a first version, easy to normalise later if you want
  faceted search by service type.
- No image/logo upload for listings yet — add via an object storage
  provider (e.g. Vercel Blob, Cloudflare R2, or Stripe-adjacent Uploadcare)
  if wanted.
- One admin password rather than per-user accounts.
- No automated email notifications (e.g. "your listing was approved") —
  Stripe's own receipt emails cover the payment side; add
  [Resend](https://resend.com) or similar if you want your own emails too.
