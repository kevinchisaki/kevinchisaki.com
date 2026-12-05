# kevinchisaki.com

Portfolio for Kevin Chisaki, Design Engineer. The site is also a portfolio piece:
code quality, accessibility, and motion craft are all on display. Build like a
hiring manager is reading the source (they will be — this repo is public).

## Sections
- **Work** — case studies. Most are under NDA: each gets a public "front door"
  (teaser, role, outcomes, Request access) and a gated body only approved viewers see.
- **Craft** — the playground: small interactive design-engineering experiments.
- **About** — bio, contact, links.
- **Writing** — later. MDX setup should make it a new folder, not a refactor.

## Stack
- Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict)
- pnpm (never npm or yarn in this repo)
- Tailwind CSS v4; design tokens live as CSS custom properties in
  `src/styles/tokens.css`, mirrored from Figma variables, and are exposed to Tailwind via `@theme`
- Base UI for interactive primitives in the core site
- UI SDK (Vercel Labs, beta) ONLY inside `src/app/craft/**` experiments
- Motion for animation
- MDX for content (`content/`)
- Clerk (Waitlist mode) for gated access — not set up yet
- Hosting: Vercel (preview deploy per branch)

## Structure
```
src/app/            routes (work, craft, about)
src/components/     shared UI (ui/ = primitives, site/ = layout pieces)
src/styles/         tokens.css, globals
src/lib/            helpers (content loading, access checks)
content/work/       PUBLIC front-door MDX only
content/craft/      notes for each playground experiment
content/gated/      gitignored locally; production source is a private repo/storage
```

## Hard rules: gated / NDA content
1. Never commit gated case-study content, images, or client names that are
   under NDA to this repo. `content/gated/` is gitignored for a reason.
2. Gated content is rendered only in Server Components, after an access check.
   Never put it in `public/`, a client component, or a static import a client bundle can reach.
3. Check access in the page/data layer, not only in `proxy.ts`.
4. Gated images go through an access-checked route handler or short-lived signed URLs.
5. Gated pages are `noindex`.
If a task would break any of these, stop and ask.

## Design & code rules
- Use tokens, not magic numbers (colors, spacing, radii, type, durations, easings).
- Every interactive element works by keyboard, has visible focus, correct roles/labels.
- Respect `prefers-reduced-motion` in every animation.
- Server Components by default; add `"use client"` only where interaction needs it.
- Small, focused components. No new dependencies without saying why.
- Craft experiments are self-contained in their own route folder and lazy-loaded.

## Workflow
- Designs come from Figma or Paper via MCP. Match the design; ask when it is ambiguous
  rather than inventing.
- Visual feedback arrives as Agentation annotations (selectors, file paths, component tree).
  Resolve each annotation with a one-line summary of what changed.
- Work on a branch per feature; Kevin reviews diffs in his editor and merges after
  checking the Vercel preview.
- Before every commit: `pnpm lint && pnpm build` must pass.
- Commits: small, conventional (`feat:`, `fix:`, `style:`, `chore:`, `docs:`),
  written so the public history reads well.
- Use the Next.js DevTools MCP to check errors and routes instead of guessing.
