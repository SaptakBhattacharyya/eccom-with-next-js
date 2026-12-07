import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { getSession } from "@/lib/auth";

async function RegisterContent({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await getSession();
  if (session) {
    const { callbackUrl } = await searchParams;
    const safeCallback =
      callbackUrl &&
      callbackUrl.startsWith("/") &&
      !callbackUrl.startsWith("//")
        ? callbackUrl
        : "/";
    redirect(safeCallback);
  }
  return <AuthForm mode="register" />;
}

export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-72 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
      }
    >
      <RegisterContent searchParams={searchParams} />
    </Suspense>
  );
}
