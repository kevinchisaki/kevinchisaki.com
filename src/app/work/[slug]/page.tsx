import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEntry, getSlugs } from "@/lib/content";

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
  return { title: entry.meta.title, description: entry.meta.summary };
}

/**
 * Public front door for a case study: teaser, role, outcomes and (later)
 * Request access. The gated body will render below in a separate Server
 * Component, after an access check — never from this repo's content.
 */
export default async function WorkEntryPage({
  params,
}: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const entry = await getEntry("work", slug);
  if (!entry) notFound();

  const { meta, Content } = entry;

  return (
    <article className="flex max-w-measure flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{meta.title}</h1>
        <p className="text-lg text-fg-muted">{meta.summary}</p>
      </header>

      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        <dt className="text-fg-muted">Role</dt>
        <dd>{meta.role}</dd>
        <dt className="text-fg-muted">Year</dt>
        <dd>{meta.year}</dd>
      </dl>

      {meta.outcomes.length > 0 && (
        <section aria-labelledby="outcomes" className="flex flex-col gap-2">
          <h2 id="outcomes" className="text-lg font-medium">
            Outcomes
          </h2>
          <ul className="list-disc pl-6">
            {meta.outcomes.map((outcome) => (
              <li key={outcome}>{outcome}</li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-col gap-4">
        <Content />
      </div>
    </article>
  );
}
