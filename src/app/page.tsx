import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex max-w-measure flex-col gap-6">
      <h1 className="text-2xl font-semibold">Kevin Chisaki</h1>
      <p className="text-lg text-fg-muted">
        Design Engineer. Placeholder intro until the real copy lands.
      </p>
      <ul className="flex gap-6">
        <li>
          <Link href="/work">Work</Link>
        </li>
        <li>
          <Link href="/craft">Craft</Link>
        </li>
        <li>
          <Link href="/about">About</Link>
        </li>
      </ul>
    </div>
  );
}
