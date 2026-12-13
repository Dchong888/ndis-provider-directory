import { prisma } from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/adminAuth";
import { login, logout, approveProvider, rejectProvider, expireProvider } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!isAdminAuthed()) {
    return (
      <div className="max-w-sm mx-auto px-4 py-20">
        <h1 className="text-xl font-bold mb-4">Admin login</h1>
        <form action={login} className="space-y-3">
          <input
            type="password"
            name="password"
            placeholder="Admin password"
            required
            className="w-full border rounded-md px-3 py-2"
          />
          <button
            type="submit"
            className="w-full bg-brand-600 text-white rounded-md px-4 py-2 hover:bg-brand-700"
          >
            Log in
          </button>
        </form>
      </div>
    );
  }

  const providers = await prisma.provider.findMany({
    orderBy: { createdAt: "desc" },
  });

  const grouped = {
    PENDING_REVIEW: providers.filter((p) => p.status === "PENDING_REVIEW"),
    ACTIVE: providers.filter((p) => p.status === "ACTIVE"),
    PENDING_PAYMENT: providers.filter((p) => p.status === "PENDING_PAYMENT"),
    REJECTED: providers.filter((p) => p.status === "REJECTED"),
    EXPIRED: providers.filter((p) => p.status === "EXPIRED"),
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Admin — listing moderation</h1>
        <form action={logout}>
          <button className="text-sm text-gray-500 underline">Log out</button>
        </form>
      </div>

      <Section
        title={`Awaiting review (${grouped.PENDING_REVIEW.length})`}
        note="Paid — approve to make these public."
      >
        {grouped.PENDING_REVIEW.map((p) => (
          <ProviderRow key={p.id} p={p}>
            <form action={approveProvider.bind(null, p.id)}>
              <button className="btn-green">Approve</button>
            </form>
            <form action={rejectProvider.bind(null, p.id)}>
              <button className="btn-red">Reject</button>
            </form>
          </ProviderRow>
        ))}
      </Section>

      <Section title={`Active (${grouped.ACTIVE.length})`}>
        {grouped.ACTIVE.map((p) => (
          <ProviderRow key={p.id} p={p}>
            <form action={expireProvider.bind(null, p.id)}>
              <button className="btn-red">Expire</button>
            </form>
          </ProviderRow>
        ))}
      </Section>

      <Section
        title={`Pending payment (${grouped.PENDING_PAYMENT.length})`}
        note="Submitted but never completed Stripe checkout — nothing to do, these clean themselves up over time."
      >
        {grouped.PENDING_PAYMENT.map((p) => (
          <ProviderRow key={p.id} p={p} />
        ))}
      </Section>

      <Section title={`Rejected (${grouped.REJECTED.length})`}>
        {grouped.REJECTED.map((p) => (
          <ProviderRow key={p.id} p={p}>
            <form action={approveProvider.bind(null, p.id)}>
              <button className="btn-green">Re-approve</button>
            </form>
          </ProviderRow>
        ))}
      </Section>

      <Section title={`Expired (${grouped.EXPIRED.length})`}>
        {grouped.EXPIRED.map((p) => (
          <ProviderRow key={p.id} p={p}>
            <form action={approveProvider.bind(null, p.id)}>
              <button className="btn-green">Reactivate</button>
            </form>
          </ProviderRow>
        ))}
      </Section>

      <style>{`
        .btn-green { background:#16a34a; color:white; padding:0.4rem 0.8rem; border-radius:0.375rem; font-size:0.875rem; }
        .btn-red { background:#dc2626; color:white; padding:0.4rem 0.8rem; border-radius:0.375rem; font-size:0.875rem; }
      `}</style>
    </div>
  );
}

function Section({ title, note, children }) {
  return (
    <div className="mb-10">
      <h2 className="font-semibold text-lg mb-1">{title}</h2>
      {note && <p className="text-xs text-gray-400 mb-3">{note}</p>}
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function ProviderRow({ p, children }) {
  return (
    <div className="bg-white border rounded-md p-4 flex items-center justify-between gap-4">
      <div>
        <p className="font-medium">
          {p.businessName}{" "}
          <span className="text-xs text-gray-400 font-normal">
            ({p.plan === "FEATURED" ? "Featured" : "Basic"})
          </span>
        </p>
        <p className="text-sm text-gray-500">
          {p.suburb}, {p.state} · {p.email} · ABN {p.abn}
        </p>
        {p.paidUntil && (
          <p className="text-xs text-gray-400">
            Paid until {new Date(p.paidUntil).toLocaleDateString()}
          </p>
        )}
      </div>
      <div className="flex gap-2 shrink-0">{children}</div>
    </div>
  );
}
