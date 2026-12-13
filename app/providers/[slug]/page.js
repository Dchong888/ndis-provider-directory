import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function ProviderPage({ params }) {
  const provider = await prisma.provider.findUnique({
    where: { slug: params.slug },
  });

  if (!provider || provider.status !== "ACTIVE") {
    notFound();
  }

  const services = provider.services
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <a href="/" className="text-sm text-brand-600 hover:underline">
        ← Back to directory
      </a>

      <div className="bg-white border rounded-lg p-6 mt-4">
        {provider.plan === "FEATURED" && (
          <span className="inline-block text-xs font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded mb-3">
            Featured listing
          </span>
        )}

        <h1 className="text-2xl font-bold mb-1">{provider.businessName}</h1>
        <p className="text-gray-500 mb-4">
          {provider.suburb}, {provider.state} {provider.postcode}
        </p>

        <p className="whitespace-pre-line mb-6">{provider.description}</p>

        <div className="mb-6">
          <h2 className="font-semibold mb-2">Services</h2>
          <div className="flex flex-wrap gap-2">
            {services.map((s) => (
              <span key={s} className="text-sm bg-gray-100 px-3 py-1 rounded-full">
                {s}
              </span>
            ))}
          </div>
        </div>

        {provider.ndisRegistered && (
          <div className="bg-green-50 border border-green-200 text-green-800 text-sm rounded-md p-3 mb-6">
            This business reports that it is NDIS registered
            {provider.registrationNote ? ` (${provider.registrationNote})` : ""}. This is{" "}
            <strong>self-reported and not verified</strong> by this directory. Confirm current
            status on the{" "}
            <a
              className="underline"
              href="https://www.ndiscommission.gov.au/providers/provider-register"
              target="_blank"
              rel="noreferrer"
            >
              NDIS Commission's provider register
            </a>
            .
          </div>
        )}

        <div className="border-t pt-4 space-y-1 text-sm">
          <p>
            <strong>Contact:</strong> {provider.contactName}
          </p>
          <p>
            <strong>Phone:</strong> {provider.phone}
          </p>
          <p>
            <strong>Email:</strong>{" "}
            <a className="text-brand-600 underline" href={`mailto:${provider.email}`}>
              {provider.email}
            </a>
          </p>
          {provider.website && (
            <p>
              <strong>Website:</strong>{" "}
              <a
                className="text-brand-600 underline"
                href={provider.website}
                target="_blank"
                rel="noreferrer"
              >
                {provider.website}
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
