/**
 * First focusable element on every page. Hidden until focused, then jumps
 * keyboard and screen-reader users past the header to <main id="main">.
 */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-label focus:text-accent-fg"
    >
      Skip to content
    </a>
  );
}
