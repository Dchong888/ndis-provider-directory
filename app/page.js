import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function getProviders(searchParams) {
  const { q, state, ndis } = searchParams;

  // Postgres: `mode: "insensitive"` gives case-insensitive matching.
  // (If you switch the datasource back to SQLite for local dev, remove
  // `mode: "insensitive"` from each filter below — SQLite doesn't support it,
  // but its default `contains`/`equals` are already case-insensitive for
  // ASCII text.)
  const where = {
    status: "ACTIVE",
    ...(state ? { state: { equals: state, mode: "insensitive" } } : {}),
    ...(ndis === "1" ? { ndisRegistered: true } : {}),
    ...(q
      ? {
          OR: [
            { businessName: { contains: q, mode: "insensitive" } },
            { services: { contains: q, mode: "insensitive" } },
            { suburb: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  // Featured plan first, then most recently approved
  const providers = await prisma.provider.findMany({
    where,
    orderBy: [{ plan: "desc" }, { updatedAt: "desc" }],
  });

  return providers;
}

export default async function HomePage({ searchParams }) {
  const providers = await getProviders(searchParams || {});

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <section className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Find an NDIS provider</h1>
        <p className="text-gray-600 max-w-2xl">
          Search providers by name, service or suburb. Listings are paid placements — see the
          disclosure in the footer for how this directory works.
        </p>
      </section>

      <form className="bg-white border rounded-lg p-4 mb-8 grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          type="text"
          name="q"
          placeholder="Service, business or suburb"
          defaultValue={searchParams?.q || ""}
          className="border rounded-md px-3 py-2 md:col-span-2"
        />
        <input
          type="text"
          name="state"
          placeholder="State (e.g. NSW)"
          defaultValue={searchParams?.state || ""}
          className="border rounded-md px-3 py-2"
        />
        <label className="flex items-center gap-2 border rounded-md px-3 py-2">
          <input
            type="checkbox"
            name="ndis"
            value="1"
            defaultChecked={searchParams?.ndis === "1"}
          />
          <span className="text-sm">NDIS registered only (self-reported)</span>
        </label>
        <button
          type="submit"
          className="bg-brand-600 text-white rounded-md px-4 py-2 md:col-span-4 md:w-40 hover:bg-brand-700"
        >
          Search
        </button>
      </form>

      {providers.length === 0 ? (
        <p className="text-gray-500">No providers match your search yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {providers.map((p) => (
            <a
              key={p.id}
              href={`/providers/${p.slug}`}
              className={`block border rounded-lg p-5 bg-white hover:shadow-md transition ${
                p.plan === "FEATURED" ? "border-brand-500 ring-1 ring-brand-200" : ""
              }`}
            >
              {p.plan === "FEATURED" && (
                <span className="inline-block text-xs font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded mb-2">
                  Featured
                </span>
              )}
              <h2 className="font-semibold text-lg">{p.businessName}</h2>
              <p className="text-sm text-gray-500 mb-2">
                {p.suburb}, {p.state}
              </p>
              <p className="text-sm text-gray-700 line-clamp-2">{p.description}</p>
              <p className="text-xs text-gray-400 mt-2">{p.services}</p>
              {p.ndisRegistered && (
                <span className="inline-block mt-2 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded">
                  NDIS registered (self-reported)
                </span>
              )}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
