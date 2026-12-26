import localFont from "next/font/local";

/*
 * The only place typefaces are loaded (a lint rule keeps next/font here).
 * Components only use role utilities (`text-body`, `text-title` …) and
 * `--font-sans`, so swapping a typeface never leaves this file.
 *
 * ATC Arquette is licensed, so its files aren't in this public repo:
 * scripts/fetch-fonts.mts downloads them before each build. Its license also
 * rules out converting or subsetting them. The design uses these two weights.
 *
 * Roboto Mono is open source (OFL), so its Latin variable font is committed.
 * Nothing is fetched from Google Fonts, so builds work without it.
 */
const sans = localFont({
  variable: "--font-face-sans",
  src: [
    {
      path: "../assets/fonts/atc_arquette_regular_2025.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../assets/fonts/atc_arquette_semibold_2025.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  display: "swap",
});

const mono = localFont({
  variable: "--font-face-mono",
  src: "../assets/roboto-mono/roboto-mono-latin.woff2",
  weight: "100 700",
  display: "swap",
});

/** Class names that define the font variables; put them on <html>. */
export const fontVariables = `${sans.variable} ${mono.variable}`;
