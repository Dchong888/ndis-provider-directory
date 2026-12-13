"use client";

import { useState } from "react";
import { PLANS } from "@/lib/plans";

const initialState = {
  businessName: "",
  abn: "",
  contactName: "",
  email: "",
  phone: "",
  website: "",
  description: "",
  services: "",
  suburb: "",
  state: "",
  postcode: "",
  ndisRegistered: false,
  registrationNote: "",
  plan: "BASIC",
};

export default function ListYourBusinessPage() {
  const [form, setForm] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const createRes = await fetch("/api/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const createData = await createRes.json();

      if (!createRes.ok) {
        setError(createData.error || "Something went wrong submitting your listing.");
        setSubmitting(false);
        return;
      }

      const checkoutRes = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ providerId: createData.id }),
      });
      const checkoutData = await checkoutRes.json();

      if (!checkoutRes.ok) {
        setError(checkoutData.error || "Could not start checkout.");
        setSubmitting(false);
        return;
      }

      window.location.href = checkoutData.url;
    } catch (err) {
      setError("Network error — please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-2">List your business</h1>
      <p className="text-gray-600 mb-6">
        Fill in your details below, choose a plan, and you'll be taken to a secure Stripe
        checkout to pay the listing fee. Your listing goes live after payment and a quick
        review.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {Object.values(PLANS).map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => update("plan", p.key)}
            className={`text-left border rounded-lg p-4 transition ${
              form.plan === p.key
                ? "border-brand-600 ring-2 ring-brand-200 bg-brand-50"
                : "border-gray-200 bg-white"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-semibold">{p.name}</span>
              <span className="text-brand-700 font-bold">{p.displayPrice}</span>
            </div>
            <p className="text-sm text-gray-600 mb-2">{p.description}</p>
            <ul className="text-xs text-gray-500 list-disc list-inside space-y-0.5">
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="bg-white border rounded-lg p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Business name" required>
            <input
              required
              className="input"
              value={form.businessName}
              onChange={(e) => update("businessName", e.target.value)}
            />
          </Field>
          <Field label="ABN" required hint="11 digits">
            <input
              required
              className="input"
              value={form.abn}
              onChange={(e) => update("abn", e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Contact name" required>
            <input
              required
              className="input"
              value={form.contactName}
              onChange={(e) => update("contactName", e.target.value)}
            />
          </Field>
          <Field label="Phone" required>
            <input
              required
              className="input"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Email" required>
            <input
              required
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </Field>
          <Field label="Website (optional)">
            <input
              className="input"
              value={form.website}
              onChange={(e) => update("website", e.target.value)}
            />
          </Field>
        </div>

        <Field label="Description" required hint="Shown on your public listing page">
          <textarea
            required
            rows={4}
            className="input"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
          />
        </Field>

        <Field label="Services" required hint="Comma-separated, e.g. Physiotherapy, Occupational Therapy">
          <input
            required
            className="input"
            value={form.services}
            onChange={(e) => update("services", e.target.value)}
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Suburb" required>
            <input
              required
              className="input"
              value={form.suburb}
              onChange={(e) => update("suburb", e.target.value)}
            />
          </Field>
          <Field label="State" required hint="e.g. NSW">
            <input
              required
              className="input"
              value={form.state}
              onChange={(e) => update("state", e.target.value)}
            />
          </Field>
          <Field label="Postcode" required>
            <input
              required
              className="input"
              value={form.postcode}
              onChange={(e) => update("postcode", e.target.value)}
            />
          </Field>
        </div>

        <div className="border rounded-md p-4 bg-gray-50">
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={form.ndisRegistered}
              onChange={(e) => update("ndisRegistered", e.target.checked)}
              className="mt-1"
            />
            <span className="text-sm">
              We are an NDIS registered provider. I understand this will be shown as{" "}
              <strong>self-reported, unverified</strong> on the public listing, and that
              providing false information here may breach this directory's terms and
              Australian Consumer Law.
            </span>
          </label>
          {form.ndisRegistered && (
            <input
              className="input mt-3"
              placeholder="Registration number (optional)"
              value={form.registrationNote}
              onChange={(e) => update("registrationNote", e.target.value)}
            />
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md p-3">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-brand-600 text-white rounded-md px-4 py-3 font-semibold hover:bg-brand-700 disabled:opacity-50"
        >
          {submitting ? "Redirecting to payment…" : "Continue to payment"}
        </button>
      </form>

      <style jsx global>{`
        .input {
          width: 100%;
          border: 1px solid #d1d5db;
          border-radius: 0.375rem;
          padding: 0.5rem 0.75rem;
        }
      `}</style>
    </div>
  );
}

function Field({ label, required, hint, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium mb-1 block">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      {children}
      {hint && <span className="text-xs text-gray-400 mt-1 block">{hint}</span>}
    </label>
  );
}
