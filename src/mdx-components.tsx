import type { MDXComponents } from "mdx/types";

// Global MDX element mappings. Required by @next/mdx in the App Router.
// Add styled overrides (headings, links, images) here once the type system lands.
const components: MDXComponents = {};

export function useMDXComponents(): MDXComponents {
  return components;
}
