import { PageNavToggle } from "@/components/ui/page-nav-toggle";

const NAV_ITEMS = [
  // The home page is the work index, so case studies belong to it.
  { href: "/", label: "Work", owns: ["/work"] },
  { href: "/about", label: "About" },
] as const;

export function SiteHeader() {
  return (
    <header className="flex justify-center px-6 pt-6">
      <PageNavToggle variant="text" items={NAV_ITEMS} />
    </header>
  );
}
