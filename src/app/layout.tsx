import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { DevFeedback } from "@/components/site/dev-feedback";
import { DevTuning } from "@/components/site/dev-tuning";
import { MotionProvider } from "@/components/site/motion-provider";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SkipLink } from "@/components/site/skip-link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Kevin Chisaki, Design Engineer",
    template: "%s · Kevin Chisaki",
  },
  description: "Portfolio of Kevin Chisaki, Design Engineer.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <SkipLink />
        <SiteHeader />
        {/* tabIndex lets the skip link move focus here in every browser. */}
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-page flex-1 px-6 py-12 outline-none"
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
