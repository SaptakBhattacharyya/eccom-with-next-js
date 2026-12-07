import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms of service, shipping, and privacy policy for Eccom.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        Terms &amp; Conditions
      </h1>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-8 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            1. Orders &amp; Pricing
          </h2>
          <p>
            All product prices are displayed in USD and verified server-side
            against our live MongoDB catalog at the time an order is placed.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            2. Shipping &amp; Returns
          </h2>
          <p>
            Orders ship within 1&ndash;2 business days. Unused items in
            original packaging are eligible for return within 30 days of
            delivery.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            3. Privacy &amp; Accounts
          </h2>
          <p>
            Account credentials are stored securely with bcrypt hashing and
            HTTP-only signed session cookies.
          </p>
        </section>
      </div>
    </div>
  );
}
