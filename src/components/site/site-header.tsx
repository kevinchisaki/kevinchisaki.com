import Link from "next/link";
import { NavLink } from "./nav-link";

const NAV_ITEMS = [
  { href: "/work", label: "Work" },
  { href: "/craft", label: "Craft" },
  { href: "/about", label: "About" },
] as const;

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-page items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="text-label">
          Kevin Chisaki
        </Link>
        <nav aria-label="Primary">
          <ul className="flex gap-6">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  className="text-label text-fg-muted aria-[current=page]:text-fg"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
