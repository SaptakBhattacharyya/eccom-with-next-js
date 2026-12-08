import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer, Navbar } from "@/components";
import { AuthSessionProvider } from "@/components/auth/AuthSessionProvider";
import { StoreSyncController } from "@/components/auth/StoreSyncController";
import { StorefrontChrome } from "@/components/layout/StorefrontChrome";
import { publicEnv } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${publicEnv.storeName} | Modern E-Commerce Storefront`,
    template: `%s | ${publicEnv.storeName}`,
  },
  description:
    "Full-stack Next.js App Router e-commerce platform built with TypeScript, Auth.js, MongoDB, Zustand, and Tailwind CSS.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full scroll-smooth antialiased">
      <body className="flex min-h-full flex-col bg-[#FAF7F2] font-sans text-[#1A1D1B] dark:bg-slate-950 dark:text-slate-50">
        <AuthSessionProvider>
          <StoreSyncController />
          <Suspense
            fallback={
              <div className="h-16 border-b border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-950" />
            }
          >
            <StorefrontChrome>
              <Navbar />
            </StorefrontChrome>
          </Suspense>
          <div className="flex-1">{children}</div>
          <Suspense fallback={null}>
            <StorefrontChrome>
              <Footer />
            </StorefrontChrome>
          </Suspense>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
