"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { syncCartOnLoginAction } from "@/lib/actions/cart.actions";
import { setCartSyncPaused } from "@/components/auth/StoreSyncController";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from "@/lib/validations/auth.schema";

interface AuthFormProps {
  mode: "login" | "register";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { update } = useSession();
  const searchParams = useSearchParams();
  const rawCallback = searchParams.get("callbackUrl") || "";
  const hasExplicitCallback =
    rawCallback.startsWith("/") && !rawCallback.startsWith("//");
  const safeCallback = hasExplicitCallback ? rawCallback : "/";

  async function finalizeAuthenticatedNavigation() {
    let targetPath = safeCallback;
    setCartSyncPaused(true);
    try {
      const sessionRes = await fetch("/api/auth/session")
        .then((res) =>
          res.ok
            ? (res.json() as Promise<{ user?: { id?: string; role?: string } }>)
            : null,
        )
        .catch(() => null);
      const sessionUserId = sessionRes?.user?.id ?? null;
      if (!hasExplicitCallback && sessionRes?.user?.role === "ADMIN") {
        targetPath = "/admin";
      }

      const { items: localItems, ownerUserId } = useCartStore.getState();
      if (ownerUserId === null) {
        const syncRes = await syncCartOnLoginAction(
          localItems.map((item) => ({
            productId: item.productId,
            variant: item.variant,
            quantity: item.quantity,
          })),
        );
        if (syncRes.success && syncRes.data) {
          useCartStore.getState().setItems(syncRes.data, sessionUserId);
        }
      }

      const guestWishlist = useWishlistStore.getState().productIds;
      if (guestWishlist.length > 0) {
        const wishRes = await fetch("/api/wishlist", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productIds: guestWishlist }),
        })
          .then((res) =>
            res.ok ? (res.json() as Promise<{ wishlist?: string[] }>) : null,
          )
          .catch(() => null);
        if (wishRes?.wishlist) {
          useWishlistStore.getState().setItems(wishRes.wishlist);
        }
      }
    } finally {
      setCartSyncPaused(false);
    }

    await update().catch(() => null);
    router.push(targetPath);
    router.refresh();
  }

  const [serverFeedback, setServerFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const loginForm = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const registerForm = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  async function onLoginSubmit(values: LoginInput) {
    setServerFeedback(null);
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (result?.error) {
      setServerFeedback({
        type: "error",
        message: "Invalid email or password.",
      });
      return;
    }

    setServerFeedback({
      type: "success",
      message: "Signed in! Syncing your session...",
    });
    await finalizeAuthenticatedNavigation();
  }

  async function onRegisterSubmit(values: RegisterInput) {
    setServerFeedback(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await res.json()) as {
        error?: string;
        fieldErrors?: Record<string, string[] | undefined>;
      };

      if (!res.ok) {
        if (data.fieldErrors?.name?.[0]) {
          registerForm.setError("name", { message: data.fieldErrors.name[0] });
        }
        if (data.fieldErrors?.email?.[0]) {
          registerForm.setError("email", {
            message: data.fieldErrors.email[0],
          });
        }
        if (data.fieldErrors?.password?.[0]) {
          registerForm.setError("password", {
            message: data.fieldErrors.password[0],
          });
        }
        setServerFeedback({
          type: "error",
          message: data.error ?? "Unable to create account.",
        });
        return;
      }

      const signInResult = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (signInResult?.error) {
        router.push("/login");
        return;
      }

      setServerFeedback({
        type: "success",
        message: "Account created! Redirecting...",
      });
      await finalizeAuthenticatedNavigation();
    } catch {
      setServerFeedback({
        type: "error",
        message: "Network error while creating your account.",
      });
    }
  }

  const isSubmitting =
    mode === "login"
      ? loginForm.formState.isSubmitting
      : registerForm.formState.isSubmitting;

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {mode === "login" ? "Sign in to Eccom" : "Create your account"}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {mode === "login"
            ? "Access orders, synced cart, wishlist, and checkout."
            : "Join Eccom to track orders and save favorites."}
        </p>
      </div>

      {mode === "login" ? (
        <form
          onSubmit={loginForm.handleSubmit(onLoginSubmit)}
          noValidate
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="login-email"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(loginForm.formState.errors.email)}
              aria-describedby={
                loginForm.formState.errors.email
                  ? "login-email-error"
                  : undefined
              }
              {...loginForm.register("email")}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            {loginForm.formState.errors.email && (
              <p
                id="login-email-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {loginForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(loginForm.formState.errors.password)}
              aria-describedby={
                loginForm.formState.errors.password
                  ? "login-password-error"
                  : undefined
              }
              {...loginForm.register("password")}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            {loginForm.formState.errors.password && (
              <p
                id="login-password-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {loginForm.formState.errors.password.message}
              </p>
            )}
          </div>

          {serverFeedback && (
            <p
              role="alert"
              className={
                serverFeedback.type === "error"
                  ? "rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                  : "rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
              }
            >
              {serverFeedback.message}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-50 dark:bg-emerald-500 dark:text-slate-950"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      ) : (
        <form
          onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
          noValidate
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="register-name"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Full name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              aria-invalid={Boolean(registerForm.formState.errors.name)}
              aria-describedby={
                registerForm.formState.errors.name
                  ? "register-name-error"
                  : undefined
              }
              {...registerForm.register("name")}
              placeholder="Alex Mercer"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            {registerForm.formState.errors.name && (
              <p
                id="register-name-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {registerForm.formState.errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Email address
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(registerForm.formState.errors.email)}
              aria-describedby={
                registerForm.formState.errors.email
                  ? "register-email-error"
                  : undefined
              }
              {...registerForm.register("email")}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            {registerForm.formState.errors.email && (
              <p
                id="register-email-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {registerForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Password
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(registerForm.formState.errors.password)}
              aria-describedby={
                registerForm.formState.errors.password
                  ? "register-password-error"
                  : undefined
              }
              {...registerForm.register("password")}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            {registerForm.formState.errors.password && (
              <p
                id="register-password-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {registerForm.formState.errors.password.message}
              </p>
            )}
          </div>

          {serverFeedback && (
            <p
              role="alert"
              className={
                serverFeedback.type === "error"
                  ? "rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                  : "rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
              }
            >
              {serverFeedback.message}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-50 dark:bg-emerald-500 dark:text-slate-950"
          >
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
      )}

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
        <span className="mx-3 shrink text-xs text-slate-400">or</span>
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
      </div>

      <button
        type="button"
        onClick={() => signIn("google", { callbackUrl: safeCallback })}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <span>Continue with Google</span>
      </button>

      {mode === "login" && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            Seeded Demo Emails:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => loginForm.setValue("email", "customer@eccom.dev")}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              customer@eccom.dev
            </button>
            <button
              type="button"
              onClick={() => loginForm.setValue("email", "admin@eccom.dev")}
              className="rounded-lg border border-indigo-300 bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
            >
              admin@eccom.dev
            </button>
          </div>
        </div>
      )}

      <p className="text-center text-xs text-slate-600 dark:text-slate-400">
        {mode === "login" ? (
          <>
            New to Eccom?{" "}
            <Link
              href={
                safeCallback !== "/"
                  ? `/register?callbackUrl=${encodeURIComponent(safeCallback)}`
                  : "/register"
              }
              className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link
              href={
                safeCallback !== "/"
                  ? `/login?callbackUrl=${encodeURIComponent(safeCallback)}`
                  : "/login"
              }
              className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Sign in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
