import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { getSession } from "@/lib/auth";

async function LoginContent({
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
        : session.role === "ADMIN"
          ? "/admin"
          : "/";
    redirect(safeCallback);
  }
  return <AuthForm mode="login" />;
}

export default function LoginPage({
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
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
