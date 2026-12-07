import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { SessionUser, UserRole } from "@/types";

/**
 * Resolves the safe internal request pathname forwarded by `proxy.ts`.
 */
export async function resolveCallbackUrl(fallback = "/"): Promise<string> {
  try {
    const hdrs = await headers();
    const rawPath = hdrs.get("x-pathname");
    if (rawPath && rawPath.startsWith("/") && !rawPath.startsWith("//")) {
      return rawPath;
    }
  } catch {
    // Fallback cleanly outside request scopes.
  }
  return fallback;
}

/**
 * Reads the authenticated Auth.js session on the server.
 */
export async function getSession(): Promise<SessionUser | null> {
  await headers();
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name ?? session.user.email,
    email: session.user.email,
    image: session.user.image ?? null,
    role: (session.user.role as UserRole) ?? "USER",
  };
}

/**
 * Server-side auth guard redirecting guests to /login?callbackUrl=...
 */
export async function requireSession(callbackUrl = "/"): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return session;
}

/**
 * Server-side admin guard redirecting guests to login.
 * Returns null if authenticated as a non-admin USER so layouts can render Access Denied.
 */
export async function getAdminSessionOrRedirect(
  callbackUrl = "/admin",
): Promise<{ user: SessionUser | null; authorized: boolean }> {
  const session = await getSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  if (session.role !== "ADMIN") {
    return { user: session, authorized: false };
  }
  return { user: session, authorized: true };
}

/**
 * Strict server-side admin check used in admin pages.
 */
export async function requireAdmin(
  callbackUrl = "/admin",
): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  if (session.role !== "ADMIN") {
    redirect("/");
  }
  return session;
}
