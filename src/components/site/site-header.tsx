import Link from "next/link";
import { PageNavToggle } from "@/components/ui/page-nav-toggle";

const NAV_ITEMS = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
] as const;

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      {/* Wraps on narrow phones, where the name and toggle don't fit in a row. */}
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="text-label">
          Kevin Chisaki
        </Link>
        <PageNavToggle variant="text" items={NAV_ITEMS} />
      </div>
    </header>
  );
}
