"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Adapts the sticky top navigation bar to blend seamlessly into the dark
 * forest-green hero banner on the Home page (`/`), while keeping the warm
 * ivory background on inner storefront routes.
 */
export function NavbarShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header
      data-home={isHome ? "true" : "false"}
      className={cn(
        "group/nav sticky top-0 z-50 border-b backdrop-blur-md transition-colors",
        isHome
          ? "border-white/10 bg-[#0B1712]/95 text-white"
          : "border-[#E6DFD3] bg-[#FAF7F2]/95 text-[#1A1D1B]",
      )}
    >
      {children}
    </header>
  );
}
