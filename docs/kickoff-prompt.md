# First Claude Code session — paste this in

Read CLAUDE.md first. Then, on a branch called `setup/foundation`:

1. Install: Base UI (check the current package name on base-ui.com), `motion`,
   and MDX support for the App Router (`@next/mdx`, `@mdx-js/loader`,
   `@mdx-js/react`, `@types/mdx`). Configure MDX in next.config.ts.
2. Create `src/styles/tokens.css` with placeholder tokens (color, space, radius,
   type scale, motion durations/easings) and wire them into Tailwind v4 via `@theme`.
   Keep them obviously placeholder — real values will come from Figma.
3. Create route skeletons: `/`, `/work`, `/work/[slug]`, `/craft`, `/craft/[slug]`,
   `/about`, with a shared layout (header nav + footer). Unstyled beyond tokens.
4. Create `content/work/`, `content/craft/` with one example MDX each, and a small
   loader in `src/lib/content.ts`. Add `content/gated/` to .gitignore.
5. Add a reduced-motion helper and a skip-to-content link.
6. Run `pnpm lint && pnpm build`, fix anything, then commit in small conventional commits.

Do NOT set up Clerk yet. Summarize what you did and anything you were unsure about.

## MCP servers still to add (ask Kevin, then follow each tool's own docs)
- Agentation (`npm install agentation -D` + its MCP server)
- Paper, if Kevin is designing in Paper for this page
