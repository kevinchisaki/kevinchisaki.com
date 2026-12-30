"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KCLogo } from "@/components/logos/kc";

/** The way back home. The home page has the same logo in its intro instead. */
export function SiteHeader() {
  if (usePathname() === "/") return null;

  return (
    <header className="flex justify-center px-6 pt-8 md:pt-16">
      <Link href="/" aria-label="Kevin Chisaki, home" className="rounded-full">
        <KCLogo />
      </Link>
    </header>
  );
}
