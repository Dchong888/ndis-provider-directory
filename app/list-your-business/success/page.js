export default function SuccessPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center">
      <h1 className="text-2xl font-bold mb-3">Payment received 🎉</h1>
      <p className="text-gray-600 mb-6">
        Thanks — your listing fee has been received. Your listing is now queued for a quick
        review and will go live shortly. You'll receive a confirmation email from Stripe for
        your records.
      </p>
      <a href="/" className="text-brand-600 underline">
        Back to the directory
      </a>
    </div>
  );
}
