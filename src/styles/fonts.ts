import { Inter, Roboto_Mono } from "next/font/google";

/*
 * The only place typefaces are loaded (a lint rule keeps next/font here).
 *
 * The design is set in ATC Arquette. Inter stands in until the web license is
 * in place. To swap: load Arquette with `next/font/local` below, keep the
 * `--font-face-sans` variable, delete the Inter import, and check the type
 * roles at /dev/tokens. Components only use role utilities (`text-body`,
 * `text-title` …) and `--font-sans`, so nothing else changes.
 */
const sans = Inter({
  variable: "--font-face-sans",
  subsets: ["latin"],
  display: "swap",
});

const mono = Roboto_Mono({
  variable: "--font-face-mono",
  subsets: ["latin"],
  display: "swap",
});

/** Class names that define the font variables; put them on <html>. */
export const fontVariables = `${sans.variable} ${mono.variable}`;
