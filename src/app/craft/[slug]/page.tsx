import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEntry, getSlugs } from "@/lib/content";

export async function generateStaticParams() {
  const slugs = await getSlugs("craft");
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/craft/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getEntry("craft", slug);
  if (!entry) return {};
  return { title: entry.meta.title, description: entry.meta.summary };
}

export default async function CraftEntryPage({
  params,
}: PageProps<"/craft/[slug]">) {
  const { slug } = await params;
  const entry = await getEntry("craft", slug);
  if (!entry) notFound();

  const { meta, Content } = entry;

  return (
    <article className="flex max-w-measure flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{meta.title}</h1>
        <p className="text-sm text-fg-muted">
          <time dateTime={meta.date}>{meta.date}</time>
        </p>
      </header>

      <div className="flex flex-col gap-4">
        <Content />
      </div>
    </article>
  );
}
