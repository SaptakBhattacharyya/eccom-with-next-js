"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface StorefrontChromeProps {
  children: ReactNode;
}

/**
 * Client Component wrapping server-rendered storefront UI passed via children.
 * Hides storefront chrome on /admin routes so the admin panel renders a separate layout.
 */
export function StorefrontChrome({ children }: StorefrontChromeProps) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) {
    return null;
  }

  return <>{children}</>;
}
