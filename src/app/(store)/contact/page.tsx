import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Eccom support and operations.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          Contact Us
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          We&apos;re here to help
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300">
          Reach out for order inquiries, warranty support, or wholesale
          partnerships.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Customer Support
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Email: support@eccom.dev
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Hours: Mon&ndash;Fri, 9:00 AM &ndash; 6:00 PM PST
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Fulfillment Studio
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            410 Terry Ave N, Seattle, WA 98109
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Returns &amp; Quality Assurance Center
          </p>
        </div>
      </div>
    </div>
  );
}
