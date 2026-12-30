import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { withDialKit } from "dialkit/next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Let .md/.mdx files act as routes or imports alongside TS/JS.
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  // The home page is the work index. Case studies keep their /work/<slug> URLs.
  async redirects() {
    return [{ source: "/work", destination: "/", permanent: false }];
  },
  // Case studies and resume links never leak their URL (which can carry an
  // access key) to other sites.
  async headers() {
    const referrer = [{ key: "Referrer-Policy", value: "same-origin" }];
    return [
      { source: "/work/:slug", headers: referrer },
      { source: "/unlock", headers: referrer },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX({
  // remark/rehype plugins go here as strings (Turbopack can't take functions).
});

// Lets the DialKit panel save values to the code. Only runs with `next dev`.
export default withDialKit(withMDX(nextConfig));
