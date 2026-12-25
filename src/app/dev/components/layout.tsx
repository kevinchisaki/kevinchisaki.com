import type { Metadata } from "next";
import { ProjectCard } from "@/components/project-card/project-card";
import { PageNavToggle } from "@/components/ui/page-nav-toggle";
import { getProjectCards } from "@/lib/content";
import { FpsReadout } from "./fps-readout";
import { StateSamples } from "./state-samples";
import { ViewSwitchDemo } from "./view-switch-demo";

export const metadata: Metadata = {
  title: "Components",
  // A reference page for design review, not part of the portfolio.
  robots: { index: false, follow: false },
};

const DEMO_PAGES = [
  { href: "/dev/components", label: "Work" },
  { href: "/dev/components/about", label: "About" },
] as const;

/**
 * Live components next to their states, to compare with Paper. This is a
 * layout so the text toggle stays mounted while it navigates between the two
 * demo pages, as it does in the site header.
 */
export default async function ComponentsLayout({
  children,
}: LayoutProps<"/dev/components">) {
  const cards = await getProjectCards();

  return (
    <div className="flex flex-col gap-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-display">Components</h1>
        <p className="max-w-measure text-body text-fg-muted">
          Live components, then each state held still to compare with the
          Component Sheet in Paper.
        </p>
      </header>

      <Section id="toggle-text" title="Page Nav Toggle - Text">
        <div className="flex flex-col gap-3">
          <PageNavToggle variant="text" label="Demo" items={DEMO_PAGES} />
          {children}
        </div>
        <StateSamples variant="text" />
      </Section>

      <Section id="toggle-icon" title="Page Nav Toggle - Icon">
        <ViewSwitchDemo />
        <StateSamples variant="icon" />
      </Section>

      <Section id="project-card" title="Project Card">
        <FpsReadout />
        <ul className="flex flex-wrap gap-12">
          {cards.map((card) => (
            <li key={card.slug}>
              <ProjectCard card={card} />
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-8">
      <h2 id={id} className="text-title">
        {title}
      </h2>
      {children}
    </section>
  );
}
