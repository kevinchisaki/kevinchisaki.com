import type { Metadata } from "next";
import Link from "next/link";
import { getEntries } from "@/lib/content";

export const metadata: Metadata = {
  title: "Work",
};

export default async function WorkPage() {
  const entries = await getEntries("work");

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold">Work</h1>
      <ul className="flex flex-col gap-6">
        {entries.map((entry) => (
          <li key={entry.slug}>
            <article className="flex flex-col gap-1">
              <h2 className="text-lg font-medium">
                <Link href={`/work/${entry.slug}`}>{entry.title}</Link>
              </h2>
              <p className="text-fg-muted">{entry.summary}</p>
              <p className="text-sm text-fg-muted">
                {entry.role}, {entry.year}
              </p>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
