import "./globals.css";

export const metadata = {
  title: "NDIS Provider Directory",
  description:
    "Find NDIS providers by location and service. A paid listings directory — see our disclosure for how listings work.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="border-b bg-white">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <a href="/" className="text-xl font-bold text-brand-700">
              NDIS Provider Directory
            </a>
            <nav className="flex items-center gap-4 text-sm">
              <a href="/" className="hover:text-brand-600">
                Browse providers
              </a>
              <a
                href="/list-your-business"
                className="bg-brand-600 text-white px-4 py-2 rounded-md hover:bg-brand-700"
              >
                List your business
              </a>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t bg-white mt-12">
          <div className="max-w-6xl mx-auto px-4 py-8 text-sm text-gray-500 space-y-2">
            <p>
              <strong>Disclosure:</strong> Listings on this site are paid placements. Businesses
              pay a fee to appear in this directory. Inclusion is not an endorsement,
              recommendation, or verification of quality, and listing order (where "Featured"
              placements appear) reflects paid tier, not ranking or merit.
            </p>
            <p>
              This directory is independently operated and is not affiliated with, endorsed by,
              or connected to the National Disability Insurance Agency (NDIA) or the NDIS Quality
              and Safeguards Commission. "NDIS registered" status shown on listings is{" "}
              <strong>self-reported by the business</strong> and has not been independently
              verified. Always check the{" "}
              <a
                className="underline"
                href="https://www.ndiscommission.gov.au/providers/provider-register"
                target="_blank"
                rel="noreferrer"
              >
                NDIS Commission's public provider register
              </a>{" "}
              to confirm a provider's current registration status before engaging them.
            </p>
            <p>© {new Date().getFullYear()} NDIS Provider Directory. All rights reserved.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
