import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Colophon",
  description: "How kevinchisaki.com is designed and built.",
};

const SOURCE_URL = "https://github.com/kevinchisaki/kevinchisaki.com";

const SECTIONS = [
  {
    title: "Design",
    items: [
      {
        term: "Paper",
        detail:
          "The layouts, colors and component sheet are drawn here, then mirrored in code as design tokens.",
      },
      {
        term: "ATC Arquette",
        detail: "The main typeface, in Regular and SemiBold.",
      },
      {
        term: "Roboto Mono",
        detail: "Years, tags and small labels.",
      },
      {
        term: "Shaders",
        detail:
          "The moving artwork on the project cards, drawn with WebGPU over a still image.",
      },
    ],
  },
  {
    title: "Code",
    items: [
      {
        term: "Next.js and React",
        detail: "The framework, written in TypeScript.",
      },
      {
        term: "Tailwind CSS",
        detail: "Styling, limited to the site's own design tokens.",
      },
      {
        term: "Motion",
        detail:
          "The carousel, card tilt and controls. Every spring lives in one file.",
      },
      {
        term: "Base UI",
        detail: "Accessible foundations for the toggles and forms.",
      },
      {
        term: "MDX",
        detail: "Case studies and craft notes.",
      },
      {
        term: "Vercel",
        detail: "Hosting, with a preview of every change.",
      },
    ],
  },
  {
    title: "Accessibility",
    items: [
      {
        term: "Keyboard",
        detail: "Every control works without a mouse and shows its focus.",
      },
      {
        term: "Reduced motion",
        detail:
          "If your device asks for less motion, springs are skipped and cards stay on their still image.",
      },
    ],
  },
];

export default function ColophonPage() {
  return (
    <article className="flex max-w-measure flex-col gap-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-display">Colophon</h1>
        <p className="text-intro text-fg-muted">
          How this site is designed and built.
        </p>
      </header>

      {SECTIONS.map(({ title, items }) => (
        <section key={title} className="flex flex-col gap-4">
          <h2 className="text-title">{title}</h2>
          <dl className="flex flex-col">
            {items.map(({ term, detail }) => (
              <div
                key={term}
                className="grid gap-x-6 gap-y-1 border-t border-border py-4 md:grid-cols-[12rem_1fr] md:items-baseline"
              >
                <dt className="text-label">{term}</dt>
                <dd className="text-fg-muted">{detail}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <p className="text-fg-muted">
        The code is public.{" "}
        <a
          href={SOURCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-sm text-fg underline underline-offset-4 hover:text-accent"
        >
          Read the source on GitHub
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </article>
  );
}
