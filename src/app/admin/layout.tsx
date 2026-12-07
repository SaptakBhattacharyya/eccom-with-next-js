import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSidebarNav } from "@/components/admin/AdminSidebarNav";
import { getAdminSessionOrRedirect, resolveCallbackUrl } from "@/lib/auth";

async function AdminAuthorizedShell({ children }: { children: ReactNode }) {
  const callbackUrl = await resolveCallbackUrl("/admin");
  const { user, authorized } = await getAdminSessionOrRedirect(callbackUrl);

  if (!authorized || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
        <div className="max-w-md rounded-3xl border border-rose-900/60 bg-slate-900 p-8 text-center">
          <span className="rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-rose-300">
            403 &mdash; Access Denied
          </span>
          <h1 className="mt-4 text-2xl font-bold text-white">
            Administrator access required
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            You are signed in as{" "}
            <span className="font-semibold text-slate-200">{user?.email}</span>{" "}
            with role <span className="font-mono">{user?.role}</span>. Only
            ADMIN accounts can access the backoffice panel.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/"
              className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Return to Storefront
            </Link>
            <Link
              href="/orders"
              className="rounded-full border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900/90 p-5 md:flex">
        <Link href="/admin" className="mb-8 flex items-center gap-3 px-2">
          <Image
            src="/images/logo.svg"
            alt="Eccom Admin Logo"
            width={32}
            height={32}
            className="h-8 w-8 rounded-lg"
          />
          <div>
            <p className="text-sm font-bold tracking-tight text-white">
              Eccom Admin
            </p>
            <p className="text-[11px] font-medium text-indigo-400">
              Backoffice Panel
            </p>
          </div>
        </Link>
        <AdminSidebarNav />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-slate-950">
        <AdminHeader admin={user} />
        <div className="border-b border-slate-800 bg-slate-900/60 p-3 md:hidden">
          <AdminSidebarNav />
        </div>
        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
          Verifying administrator session...
        </div>
      }
    >
      <AdminAuthorizedShell>{children}</AdminAuthorizedShell>
    </Suspense>
  );
}
