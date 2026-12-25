import { KCLogo } from "@/components/logos/kc";

/** Who this is, at the top of the home page. */
export function Intro() {
  return (
    <div className="flex max-w-131.5 flex-col items-center gap-4.5 text-center">
      <KCLogo />
      <div className="flex flex-col gap-1">
        <h1 className="text-display">Kevin Chisaki</h1>
        <p className="text-intro text-balance text-fg-muted">
          I&apos;m a{" "}
          <span className="text-lead text-accent-gradient">Design Engineer</span>{" "}
          who sweats the details. Obsessed about building accessible tools,
          systems thinking, and honing craft.
        </p>
      </div>
    </div>
  );
}
