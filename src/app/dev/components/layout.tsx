import type { Metadata } from "next";
import { CopyEmailButton } from "@/components/ui/copy-email-button";
import { IconLink } from "@/components/ui/icon-button";
import { ArrowRightIcon, EnvelopeIcon, LinkedInIcon, PersonIcon } from "@/components/ui/icons";
import { PageNavToggle } from "@/components/ui/page-nav-toggle";
import { PillLink } from "@/components/ui/pill-link";
import { pillLinkStyles } from "@/components/ui/pill-link.styles";
import { contact } from "@/config/contact";
import { getProjectCards } from "@/lib/content";
import { CardFocusDemo } from "./card-focus-demo";
import { CardSamples } from "./card-samples";
import { CarouselControlsDemo } from "./carousel-controls-demo";
import { ControlSamples, IconButtonSamples } from "./icon-button-samples";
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

      <Section id="icon-link" title="Icon Link - About">
        <div className="flex">
          <IconLink
            href="/about"
            label="About"
            icon={<PersonIcon />}
            variant="ring-lg"
          />
        </div>
        <IconButtonSamples variant="ring-lg" icon={<PersonIcon />} />
      </Section>

      <Section id="icon-button" title="Icon Button - Carousel">
        <IconButtonSamples variant="ring" icon={<ArrowRightIcon />} />
      </Section>

      <Section id="icon-link-solid" title="Icon Link - Social">
        <div className="flex">
          <IconLink
            href={contact.linkedin}
            label="LinkedIn"
            icon={<LinkedInIcon />}
            variant="solid"
          />
        </div>
        <IconButtonSamples variant="solid" icon={<LinkedInIcon />} />
      </Section>

      <Section id="copy-email" title="Copy Email Button">
        <div className="flex">
          <CopyEmailButton email={contact.email} />
        </div>
        <IconButtonSamples variant="solid" icon={<EnvelopeIcon />} />
      </Section>

      <Section id="pill-link" title="Pill Link - Colophon">
        <div className="flex">
          <PillLink href="/colophon" label="colophon.md" />
        </div>
        <ControlSamples className={pillLinkStyles} hover="bg-zinc-600!">
          colophon.md
        </ControlSamples>
      </Section>

      <Section id="carousel-controls" title="Carousel Controls and Page Dots">
        <CarouselControlsDemo variant="arrows" />
      </Section>

      <Section id="page-control" title="Page Control - Phones">
        <p className="max-w-measure text-body text-fg-muted">
          Tap the left or right half to step, for anyone who can&apos;t swipe.
        </p>
        <CarouselControlsDemo variant="dots" />
      </Section>

      <Section id="project-card" title="Project Card">
        <CardFocusDemo cards={cards} />
        <CardSamples slug="recovryai" />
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
