import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <div className="flex max-w-measure flex-col gap-6">
      <h1 className="text-2xl font-semibold">About</h1>
      <p>Bio and links go here.</p>
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="flex scroll-mt-8 flex-col gap-2"
      >
        <h2 id="contact-heading" className="text-lg font-medium">
          Contact
        </h2>
        <p>
          Contact details go here, including how to ask for an access code to a
          private case study.
        </p>
      </section>
    </div>
  );
}
