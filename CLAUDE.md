# kevinchisaki.com

Portfolio for Kevin Chisaki, Design Engineer. The site is also a portfolio piece:
code quality, accessibility, and motion craft are all on display. Build like a
hiring manager is reading the source (they will be — this repo is public).

## Sections
- **Home** (`/`) — intro and every project, as a carousel or grid; `/work`
  redirects here. The view switch and the About button sit under the intro. Other
  pages get the KC logo at the top, which links back here.
- **Work** — case studies. Most are under NDA: each gets a public "front door"
  (teaser, role, outcomes, "Have a code?") and a gated body only viewers with a
  valid access code see.
- **Craft** — the playground: small interactive design-engineering experiments.
- **About** — bio, contact, links.
- **Colophon** (`/colophon`) — how the site is made; linked from the footer. Keep it
  true when the stack changes.
- **Writing** — later. MDX setup should make it a new folder, not a refactor.

## Stack
- Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict)
- pnpm (never npm or yarn in this repo)
- Tailwind CSS v4; design tokens live as CSS custom properties in
  `src/styles/tokens.css`, mirrored from the Paper file "Portfolio 2027", and are
  exposed to Tailwind via `@theme`. `/dev/tokens` shows them all and
  `/dev/components` shows shared components with their states (both noindex)
- Fonts: ATC Arquette and Roboto Mono, loaded only in `src/styles/fonts.ts`.
  Arquette is licensed: never commit, convert or subset its files. They live in a
  private Vercel Blob store and `pnpm fonts` downloads them before dev and build.
  Roboto Mono is open source and committed in `src/assets/roboto-mono/`
- Base UI for interactive primitives in the core site
- UI SDK (Vercel Labs, beta) ONLY inside `src/app/craft/**` experiments
- Motion for animation
- MDX for content (`content/`)
- Gated access: per-company access codes, stored hashed in Upstash Redis (Vercel
  Marketplace); signed `jose` cookie; `@upstash/ratelimit` on attempts
- Vitest for unit tests (`pnpm test`)
- Hosting: Vercel (preview deploy per branch)

## Structure
```
src/app/            routes (work, craft, about, colophon)
src/components/     shared UI (ui/ = primitives, site/ = layout pieces)
src/styles/         tokens.css, fonts.ts (the only place typefaces load)
src/components/project-card/  ProjectCard, its shader policy and per-project colors
src/components/shaders/       card shaders exported from the Shaders app
src/components/project-carousel/  the home page's carousel and grid
src/config/shaders.ts         which cards run live shaders, and at what density
src/config/motion.ts          every spring on the site, as named presets
src/config/contact.ts         email and social links in the footer
src/lib/            helpers (content loading, gated content)
src/lib/access/     access codes: hashing, cookie, Redis store, getAccess/canView
src/app/unlock/     resume links: /unlock?key=<code>&next=/work/<slug>
scripts/code.mts    admin CLI: pnpm code:create | code:list | code:revoke | code:views
scripts/fetch-fonts.mts  downloads the licensed webfonts (gitignored)
content/work/       PUBLIC front-door MDX only
content/craft/      notes for each playground experiment; card.ts is the Craft card
public/cards/       project card posters, <slug>.webp
content/gated/      gitignored locally; production source is a private repo/storage
```

## Project cards
- Each `content/work/<slug>.mdx` exports `metadata`: `title`, `blurb`, `badge`,
  `kind`, `theme` (card text color), `position`, `gridPosition` and `gated`, plus optional `role`,
  `year` and `outcomes`. The filename is the slug. `src/lib/project-meta.ts`
  checks it, so a missing or invalid required field fails the build.
- A card layers its poster, then the live shader once ready, then content. The
  poster is all that reduced-motion visitors and browsers without WebGPU see, so
  text must pass contrast on both.
- To add a project: the MDX file, a poster, a logo in `src/components/logos/`,
  its colors in `card-visuals.ts`, and a shader in `shader-registry.ts`.
- Shaders load through `next/dynamic` with `ssr: false`; never import one directly.
  Each forwards `CardShaderProps` to `<Shader>`: re-exporting from the app
  overwrites that, so add it back. Re-export the poster when the artwork changes.
- On hover a card gets a ring, 8px away or 6px in the grid, and blue on keyboard focus.
  Under a press it shrinks (`card-link.tsx`). The link never transforms; only the plate
  inside it does, or a press near the edge would lose its click.
- Cards prefetch their full project page, so it opens at once. The gated body isn't part
  of that; it loads after the click.
- RecovryAI's `lightAngle` follows the mouse. Re-exporting overwrites it; add it back.
- `src/config/shaders.ts` is the only place to set the rendering mode and pixel
  ratio cap. The cap needs `shaders` 5.2.1 or later.

## Project carousel
- `position` is a card's place on a timeline: 0 is focused on load, past work
  counts down to the left, side quests count up to the right. Two cards can't share one.
- One motion value holds the carousel's position, and each card derives its place
  from it (`ring.ts`, pure and tested). Move it with `useCarousel`; never clone cards.
- On desktop the dots follow the timeline, so the marked one starts in the middle. In
  the deck they count from the top card.
- `gridPosition` is a card's place in the grid and the phone deck, from 1. It differs
  from the timeline: Craft comes last.
- Stack and Grid render the same seven elements, so shaders never restart. The DOM
  is reordered to match the view; the keys keep every card mounted.
- A card fills its parent, which sets its size: 282×394 in the stack, 408px
  tall and fluid in the deck, 300px tall and fluid in the grid.
- Cards get `paused` while anything moves, which holds off their hover and press.
- Below 768px the stack is a deck to swipe through (`deck.ts`, pure and tested). It
  runs on the same position, where 0 is the opening card and each layout has its own
  order of slots. CSS picks ring or deck, so the server's HTML is right at any width.
- In the deck, swiping right goes to the next card and left goes back. The desktop
  carousel is the other way around: its cards follow the pointer along the timeline.
- Phones have no arrows: `PageControl`'s dots step the deck without a swipe. Keep that.

## Gated access model
- Kevin creates one code per company (`pnpm code:create "Acme" --projects a,b --days 60`).
  Each code has a company, the project slugs it unlocks (or "all"), an expiry and
  a created date. Codes are stored only as SHA-256 hashes; the plain code is shown once.
- Employers unlock with the resume link (`/unlock?key=...&next=/work/<slug>`) or the
  "Have a code?" form on a gated front door. A valid code sets a signed, httpOnly,
  secure, sameSite=lax cookie (HS256, `ACCESS_COOKIE_SECRET`) that expires with the code.
- `getAccess()` verifies the cookie AND re-reads the code from Redis on every
  request, so `pnpm code:revoke` and expiry take effect immediately.
- Each gated render for a valid session logs a view (deduped per code, project, day).
  Prefetches never count: `connection()` holds the log until a real visit.

## Hard rules: gated / NDA content
1. Never commit gated case-study content, images, or client names that are
   under NDA to this repo. `content/gated/` is gitignored for a reason.
   Never commit or log plain access codes, `.env.local`, or real secrets.
2. Gated content is rendered only in Server Components, after `canView(slug)`.
   Never put it in `public/`, a client component, or a static import a client bundle can reach.
3. Check access in the page/data layer (`getAccess`/`canView`), never only in `proxy.ts`.
4. Gated images go through an access-checked route handler or short-lived signed URLs.
5. Gated pages are `noindex` and send `Referrer-Policy: same-origin`.
6. Code errors never say why a code failed (invalid, expired, revoked and
   "wrong project" share one message), and attempts stay rate-limited per IP.
If a task would break any of these, stop and ask.

## Design & code rules
- Use tokens, not magic numbers (colors, spacing, radii, type, durations, easings).
- Colors: use roles (`bg-background`, `text-fg`, `text-fg-muted`, `border-border`,
  `bg-accent` …), not palette steps like `zinc-700`. The site is dark-only.
  zinc-500 and darker fail contrast on the background: never use them for text.
- Type is role-based: `text-display`, `text-title`, `text-intro`, `text-lead`, `text-body`,
  `text-label`, `text-mono`, `text-mono-label`, `text-mono-tag`. Each sets size, line
  height and weight together.
  Never set a raw size, `font-semibold`, or a font family (`Arquette`) in a component;
  a typeface swap must stay a one-file change in `src/styles/fonts.ts`.
  If a design needs a style the roles don't cover, ask before adding a role.
- Every interactive element works by keyboard, has visible focus, correct roles/labels.
- Respect `prefers-reduced-motion` in every animation.
- Springs come from `src/config/motion.ts`; never write one inline. The phone deck's
  and the card press are tuned live in the DialKit panel (`pnpm dev` only), which saves
  to `swipeDials` and `cardPressDials`.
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
- Before every commit: `pnpm lint && pnpm build` must pass (and `pnpm test` when
  `src/lib/access` changes).
- Commits: small, conventional (`feat:`, `fix:`, `style:`, `chore:`, `docs:`),
  written so the public history reads well.
- Use the Next.js DevTools MCP to check errors and routes instead of guessing.
