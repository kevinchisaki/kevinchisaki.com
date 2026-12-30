import type { Metadata } from "next";
import {
  type ColorToken,
  contrastRatio,
  getDesignTokens,
} from "@/lib/design-tokens";

export const metadata: Metadata = {
  title: "Tokens",
  // A reference page for design review, not part of the portfolio.
  robots: { index: false, follow: false },
};

/*
 * Class names are written out in full so Tailwind can see them; the sample
 * text matches the Component Sheet's Type Scale rows.
 */
const TYPE_SAMPLES: Record<string, { className: string; sample: string; use: string }> = {
  display: { className: "text-display", sample: "Kevin Chisaki", use: "The name" },
  title: { className: "text-title", sample: "RecovryAI", use: "Card and section titles" },
  intro: {
    className: "text-intro text-fg-muted",
    sample: "Obsessed about building accessible tools",
    use: "The home page intro",
  },
  lead: {
    className: "text-lead text-fg-muted",
    sample: "I'm a Design Engineer who sweats the details.",
    use: "Summaries and highlights",
  },
  body: {
    className: "text-body",
    sample: "Designing a recovery experience for patients post surgery",
    use: "Running text, descriptions",
  },
  label: { className: "text-label", sample: "Work About", use: "Nav and controls" },
  mono: { className: "text-mono", sample: "2025-26 SIDE QUEST", use: "Years, tags, codes" },
  "mono-label": {
    className: "text-mono-label uppercase",
    sample: "Get in touch with me:",
    use: "Small headings",
  },
  "mono-tag": { className: "text-mono-tag uppercase", sample: "colophon.md", use: "Small pills" },
};

const FAMILY: Record<string, string> = {
  mono: "Roboto Mono",
  "mono-label": "Roboto Mono",
  "mono-tag": "Roboto Mono",
};
const SANS_FAMILY = "ATC Arquette";

/** Every color and type token next to its specs, to compare with Paper. */
export default async function TokensPage() {
  const { palette, roles, type } = await getDesignTokens();
  const all = [...roles, ...palette];

  return (
    <div className="flex flex-col gap-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-display">Tokens</h1>
        <p className="max-w-measure text-body text-fg-muted">
          Read from <code className="text-mono">src/styles/tokens.css</code> at
          build time. Contrast is against the background unless noted.
        </p>
      </header>

      <Section id="roles" title="Color roles">
        <SwatchGrid tokens={roles} all={all} />
      </Section>

      <Section id="palette" title="Palette">
        <SwatchGrid tokens={palette} all={all} />
      </Section>

      <Section id="type" title="Type roles">
        <ul className="flex flex-col">
          {type.map((token) => {
            const sample = TYPE_SAMPLES[token.role];
            return (
              <li
                key={token.role}
                className="grid gap-x-8 gap-y-2 border-t border-border py-4 last:border-b md:grid-cols-[10rem_1fr_18rem] md:items-center"
              >
                <code className="text-mono text-fg-muted">
                  text-{token.role}
                </code>
                <p className={sample?.className ?? ""}>
                  {sample?.sample ?? token.role}
                </p>
                <p className="text-mono text-fg-muted">
                  {token.sizePx} / {token.lineHeightPx} · {token.weight}
                  <br />
                  {FAMILY[token.role] ?? SANS_FAMILY}
                  {sample && (
                    <>
                      <br />
                      {sample.use}
                    </>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="gradient" title="Accent gradient">
        <div className="flex flex-col gap-2">
          <p className="text-lead">
            <span className="text-accent-gradient">Design Engineer</span>
          </p>
          <code className="text-mono text-fg-muted">
            text-accent-gradient · --gradient-accent
          </code>
        </div>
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
    <section aria-labelledby={id} className="flex flex-col gap-6">
      <h2 id={id} className="text-title">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Text colors that sit on a fill other than the background. */
const MEASURED_ON: Record<string, string> = {
  "--color-accent-fg": "--color-accent",
};

function SwatchGrid({ tokens, all }: { tokens: ColorToken[]; all: ColorToken[] }) {
  const hexOf = (name: string) => all.find((token) => token.name === name)?.hex ?? null;

  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-6">
      {tokens.map((token) => {
        const onName = MEASURED_ON[token.name] ?? "--color-background";
        const on = hexOf(onName);
        const ratio = token.hex && on ? contrastRatio(token.hex, on) : null;
        const alias = token.value.match(/^var\(--color-([\w-]+)\)$/)?.[1];

        return (
          <li key={token.name} className="flex flex-col gap-3">
            <div
              aria-hidden
              className="h-16 rounded-md border border-border"
              style={{ backgroundColor: `var(${token.name})` }}
            />
            <div className="flex flex-col">
              <code className="text-mono">{token.name.replace("--color-", "")}</code>
              <span className="text-mono text-fg-muted">
                {alias ? `${alias} · ${token.hex}` : token.hex}
              </span>
              {ratio !== null && token.name !== onName && (
                <span className="text-mono text-fg-muted">
                  {ratio.toFixed(2)}:1
                  {onName !== "--color-background" && ` on ${onName.replace("--color-", "")}`}
                  {ratio < 4.5 && " · not text"}
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
