import { KCLogo } from "@/components/logos/kc";

/** Who this is, at the top of the home page. */
export function Intro() {
  return (
    <div className="flex max-w-131.5 flex-col items-center gap-4.5 text-center md:gap-6">
      <KCLogo />
      <div className="flex flex-col gap-1">
        <h1 className="text-display">Kevin Chisaki</h1>
        <p className="text-intro text-balance text-fg-muted">
          {/* One sentence per block, so lines break by meaning at any width. */}
          <span className="block">
            I&apos;m a&nbsp;
            <span className="text-lead whitespace-nowrap text-accent-gradient">
              Design Engineer
            </span>{" "}
            who&nbsp;sweats the&nbsp;details.
          </span>{" "}
          <span className="block">
            Obsessed about building accessible&nbsp;tools, storytelling,
            systems&nbsp;thinking, and crafting delightful&nbsp;products.
          </span>
        </p>
      </div>
    </div>
  );
}
