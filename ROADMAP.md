# Roadmap

Scope: `v2/` (Next.js + Notion API blog, deployed on Vercel). `v1/` is the retired Firebase version.

## In Progress
- [ ] Design renovation of v2 — post list done for portrait viewports (see Completed); article page next (brief pending). Fonts stay system fonts.

## Planned
- [ ] Dark-mode colors for components still hard-coded for light mode: callouts, ArticleNav cards, blockquote border, passcode gate, comment section
- [ ] Back button returns to the slide (portrait) or page (landscape) the reader came from (currently always `/`)
- [ ] Make the header title look clickable (or replace it as part of the redesign)
- [ ] Render Notion text background colors (`*_background` annotations are currently ignored)
- [ ] Keep a confidential article unlocked across reloads (e.g. keep the article token in sessionStorage)
- [ ] Rate-limit `/api/check-passcode` against passcode brute force
- [ ] Migrate `@notionhq/client` v2 → v5 (v2 still ships `node-fetch`; v5 uses data sources API)
- [ ] Migrate ESLint 8 + airbnb (`.eslintrc.js`) to ESLint 9 flat config
- [ ] Replace `<img>` with `next/image` for Notion images (only remaining lint warning)
- [ ] Rewrite `v2/README.md` (still the upstream template's README)
- [ ] Verify quote rendering on a real post where a paragraph is merged into a quote

## Completed
- [x] Post status rules: Not started hidden, In progress = "Upcoming", Published/Confidential readable, "recent" badge only on readable posts ≤14 days old (2026-11-21)
- [x] Drafts and unknown slugs return a real HTTP 404 (2026-11-21)
- [x] Confidential article content served only after server-side passcode check (2026-11-21)
- [x] Comments on confidential articles require a per-article token issued by the passcode check (2026-11-21)
- [x] Circular icon back button and smooth scroll-to-top button on articles (2026-11-21)
- [x] Notion data fixes: block pagination, full rich_text (no 2000-char truncation), date-ordered prev/next, nested lists, mentions (2026-11-21)
- [x] Inline text formatting (bold/italic/strike/underline/code) and mixed-format quotes (2026-11-21)
- [x] Dark styles follow the site toggle; no theme flash on load (2026-11-21)
- [x] Upgrade to Next 16 + React 19; `npm audit` clean (2026-11-21)
- [x] Portrait post list: one unsplit row of full-viewport slides (every listed post), snapping one slide at a time; "n / total" counter; ← → buttons on hover devices; ←/→/Home/End keys (2026-12-08)
- [x] Card previews: opening paragraphs (≤3, ≤600 chars) of Published posts, fading out in the card; the Notion summary appears only in their place (upcoming, confidential, no text); content top-aligned with the date pinned to the bottom (2026-12-08)
- [x] Fluid type scale for the portrait layout (`--step--2`…`--step-3` on `.page`, 360px → 834px) and theme color tokens with dark values (2026-12-08)
- [x] Landscape viewports keep the legacy paginated grid; switched by `@media (orientation)` (2026-12-08)
- [x] `/` serves the list directly (no redirect); `/page/N` 404s when out of range or malformed (2026-12-08)

## Deferred / Reconsidered
- Splitting the portrait row (one row per year, or "load more"): rejected — the row stays unsplit; each slide fills the viewport instead.
- Summary + preview together on public cards: dropped — the divider moved card to card; the preview replaces the summary.
- `/page/N` canonical link to `/`: removed once `/page/N` became page N of the landscape grid.
- HTTP 204 / 401 for missing article pages: rejected in favor of 404 — a 204 has no body (the 404 page could not render) and 401 means "authenticate", which doesn't apply. 401 is used where it fits (wrong passcode, comments without a valid token).

## Decisions
- Portrait: the post list is one unsplit row of all posts, one full-viewport slide each (no pagination, no grouping by year). Landscape: the legacy grid, unchanged (`styles/legacy.module.css`, `POSTS_PER_PAGE`). Both layouts are in the HTML and CSS picks one, so there is no layout flash and no JS detection.
- Card previews are fetched server-side for Published posts only (never Confidential), 3 requests at a time, and cached with `unstable_cache` keyed by page id + `last_edited_time` (7-day revalidate), so a cold build fetches all ~168 once (~26s) and later renders only refetch edited posts. They add ~280 KB to the list HTML (~127 KB gzipped total); lazy-loading per slide is the fallback if that becomes a problem.
- `/page/N` renders instead of redirecting to `/`: the old permanent `/` → `/page/1` redirect is cached by returning browsers, so a redirect back would loop.
- Article tokens are HMAC-signed with a key derived from `NOTION_TOKEN` (no extra env var). Rotating the Notion token revokes all tokens. Tokens last 24h and are bound to one slug.
- All status → visibility rules live in `v2/lib/postMeta.js`; pages and APIs must use it rather than reading `Status` directly.
