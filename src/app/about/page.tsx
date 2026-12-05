import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <div className="flex max-w-measure flex-col gap-6">
      <h1 className="text-2xl font-semibold">About</h1>
      <p>Bio, contact and links go here.</p>
    </div>
  );
}
