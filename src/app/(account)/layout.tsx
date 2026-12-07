import { Suspense, type ReactNode } from "react";
import { AccountSidebarNav } from "@/components/account/AccountSidebarNav";
import { requireSession, resolveCallbackUrl } from "@/lib/auth";

async function AccountAuthorizedShell({ children }: { children: ReactNode }) {
  const callbackUrl = await resolveCallbackUrl("/account");
  await requireSession(callbackUrl);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-8 md:flex-row">
        <Suspense
          fallback={
            <aside className="h-44 w-full shrink-0 animate-pulse rounded-2xl bg-slate-100 md:w-60 dark:bg-slate-900" />
          }
        >
          <AccountSidebarNav />
        </Suspense>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-slate-500 sm:px-6 lg:px-8">
          Loading account...
        </div>
      }
    >
      <AccountAuthorizedShell>{children}</AccountAuthorizedShell>
    </Suspense>
  );
}
