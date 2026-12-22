import Link from "next/link";
import { UnlockForm } from "./unlock-form";

type LockedSectionProps = {
  slug: string;
  initialError?: string;
};

/** Shown instead of the gated body until a valid code unlocks it. */
export function LockedSection({ slug, initialError }: LockedSectionProps) {
  return (
    <section
      aria-labelledby="locked-heading"
      className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id="locked-heading" className="text-lg font-medium">
          The full case study is private
        </h2>
        <p className="text-fg-muted">
          This work is under NDA. If you have an access code, enter it below.
        </p>
      </div>
      <UnlockForm slug={slug} initialError={initialError} />
      <p className="text-sm text-fg-muted">
        Don&rsquo;t have a code?{" "}
        <Link href="/about#contact" className="text-fg underline underline-offset-2">
          Get in touch
        </Link>
      </p>
    </section>
  );
}
