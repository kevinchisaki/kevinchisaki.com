import type { Metadata } from "next";
import { DevFeedback } from "@/components/site/dev-feedback";
import { DevTuning } from "@/components/site/dev-tuning";
import { MotionProvider } from "@/components/site/motion-provider";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SkipLink } from "@/components/site/skip-link";
import { fontVariables } from "@/styles/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Kevin Chisaki, Design Engineer",
    template: "%s · Kevin Chisaki",
  },
  description: "Portfolio of Kevin Chisaki, Design Engineer.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="flex min-h-dvh flex-col">
        <SkipLink />
        <SiteHeader />
        {/* Pages sit in the middle column; one can span all three to bleed.
            tabIndex lets the skip link move focus here in every browser. */}
        <main
          id="main"
          tabIndex={-1}
          className="grid flex-1 grid-cols-[minmax(0,1fr)_minmax(0,calc(var(--container-page)-(--spacing(12))))_minmax(0,1fr)] content-start px-6 pt-8 pb-12 md:pt-16 outline-none *:col-start-2"
        >
          <MotionProvider>
            {children}
            <DevTuning />
          </MotionProvider>
        </main>
        <SiteFooter />
        <DevFeedback />
      </body>
    </html>
  );
}
