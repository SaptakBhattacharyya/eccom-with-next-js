import Link from "next/link";
import { Suspense } from "react";
import { getUserProfile } from "@/lib/account-data";
import { requireSession } from "@/lib/auth";
import AccountLoading from "../loading";

async function ProfileContent() {
  const session = await requireSession("/profile");
  const profile = await getUserProfile(session.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Your Eccom account identity and role.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Full Name
            </dt>
            <dd className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
              {profile?.name ?? session.name}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Email
            </dt>
            <dd className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
              {profile?.email ?? session.email}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Role
            </dt>
            <dd className="mt-1 inline-flex rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-bold uppercase text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              {profile?.role ?? session.role}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Saved Wishlist Items
            </dt>
            <dd className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
              {profile?.wishlist.length ?? 0}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <Link
            href="/orders"
            className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-emerald-500 dark:text-slate-950"
          >
            View My Orders
          </Link>
          <Link
            href="/wishlist"
            className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
          >
            View Wishlist
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<AccountLoading />}>
      <ProfileContent />
    </Suspense>
  );
}
