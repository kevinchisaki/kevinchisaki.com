import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after, connection } from "next/server";
import { Suspense } from "react";
import { LockedSection } from "@/components/access/locked-section";
import { getAccess, logView } from "@/lib/access/access";
import { unlocksProject } from "@/lib/access/codes";
import { isUnlockMessageKey, UNLOCK_MESSAGES } from "@/lib/access/messages";
import { getEntry, getSlugs } from "@/lib/content";
import { getGatedContent } from "@/lib/gated-content";

export async function generateStaticParams() {
  const slugs = await getSlugs("work");
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getEntry("work", slug);
  if (!entry) return {};
  return {
    title: entry.meta.title,
    description: entry.meta.blurb,
    // Gated projects stay out of search entirely, front door included.
    ...(entry.meta.gated && { robots: { index: false, follow: false } }),
  };
}

/**
 * A case study: the public front door (prerendered from content/work) and,
 * for gated projects, a body that only renders after a server-side access
 * check at request time.
 */
export default async function WorkEntryPage({
  params,
  searchParams,
}: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const entry = await getEntry("work", slug);
  if (!entry) notFound();

  const { meta, Content } = entry;

  return (
    <article className="flex max-w-measure flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-display">{meta.title}</h1>
        <p className="text-lead text-fg-muted">{meta.blurb}</p>
      </header>

      {(meta.role || meta.year) && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          {meta.role && (
            <>
              <dt className="text-fg-muted">Role</dt>
              <dd>{meta.role}</dd>
            </>
          )}
          {meta.year && (
            <>
              <dt className="text-fg-muted">Year</dt>
              <dd>{meta.year}</dd>
            </>
          )}
        </dl>
      )}

      <div className="flex flex-col gap-4">
        <Content />
      </div>

      {meta.outcomes && meta.outcomes.length > 0 && (
        <section aria-labelledby="outcomes" className="flex flex-col gap-2">
          <h2 id="outcomes" className="text-title">
            Outcomes
          </h2>
          <ul className="list-disc pl-6">
            {meta.outcomes.map((outcome) => (
              <li key={outcome}>{outcome}</li>
            ))}
          </ul>
        </section>
      )}

      {meta.gated && (
        // Reading the access cookie happens at request time; the rest of the
        // page stays prerendered.
        <Suspense fallback={<div aria-hidden className="min-h-48" />}>
          <GatedBody slug={slug} searchParams={searchParams} />
        </Suspense>
      )}
    </article>
  );
}

async function GatedBody({
  slug,
  searchParams,
}: {
  slug: string;
  searchParams: PageProps<"/work/[slug]">["searchParams"];
}) {
  const access = await getAccess();

  if (!access || !unlocksProject(access, slug)) {
    const { unlock } = await searchParams;
    const initialError = isUnlockMessageKey(unlock) ? UNLOCK_MESSAGES[unlock] : undefined;
    return <LockedSection slug={slug} initialError={initialError} />;
  }

  // Home page cards prefetch this page. Wait for a real visit, so loading a
  // project ahead of time never counts as a view.
  await connection();
  after(() => logView(access, slug));

  const Body = await getGatedContent(slug);
  if (!Body) {
    return (
      <section aria-labelledby="gated-heading" className="flex flex-col gap-2">
        <h2 id="gated-heading" className="text-title">
          Full case study
        </h2>
        <p className="text-fg-muted">
          You have access. The full write-up for this project is on its way.
        </p>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Body />
    </div>
  );
}
