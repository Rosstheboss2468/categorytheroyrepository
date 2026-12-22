# Category theory → agent-harness tests

**Goal:** use category theory to generate *tests* for AI agent harnesses, straight from a conversation with a business owner. The tests are the product, and that is where the money is.

![Project Hourglass](hourglass/project-hourglass.svg)

## The idea in one line
Model a business as a monotone co-design diagram (Censi; Fong & Spivak). Then every harness built for it must pass four generated checks:

1. **Feasibility.** PASS / FAIL / DEPENDS, sound even when the owner only gives ranges.
2. **Contracts on every wire.** Each box has a typed input, a typed output and a validator.
3. **Loud failure.** Every run ends in a contracted output or a logged escalation, never a silent error.
4. **Termination, budget caps and security.**

## Contents
- [`hourglass/`](hourglass/): Project Hourglass. Sales, then the neck (the CT test generator), then developers.

## Background
- Beatty (2026), *Sound by Construction: Interval Co-Design Semantics, Typed Holes and Loud Failure for Compiled Agent Harnesses*. Draft; source in the second brain.
- Censi, *A Mathematical Theory of Co-Design*, [arXiv:1512.08055](https://arxiv.org/abs/1512.08055)
- Fong & Spivak, *Seven Sketches in Compositionality*, [arXiv:1803.05316](https://arxiv.org/abs/1803.05316)

## Website (cromorph.com)

Source for https://cromorph.com. Astro with React islands, Tailwind and KaTeX; served by the Astro Node adapter.

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Build to `dist/` |
| `npm start` | Serve the build (`HOST`, `PORT` from the environment) |
| `npm test` | Data and build audits (run after `npm run build` for the build audit) |
| `npm run e2e` | Playwright tests at 390 px and 1440 px |
| `npm run typecheck` | `astro check` |
| `node scripts/check-external-links.mjs` | Checks every external link (needs network) |

### Content

All content is typed data in `src/data/`. Every claim, direction and agent reading carries one status: Established, Claim, Open or Analogy. Only PDFs written by the site's author go in `public/papers/`; everything else is a link.

### Deploying on Railway

Build command `npm run build`, start command `npm start`. Railway sets `PORT`; set `HOST=0.0.0.0`. If the custom domain targets port 8080, set `PORT=8080` on the service.

### Forum (Phase 2)

The forum lives under `/discuss/`. It is closed to the public until `PUBLIC_FORUM_OPEN=true`; until then only the admin (signed in at `/discuss/admin`) can see and use it.

Set up once:

1. Create a Supabase project. In SQL Editor, run `supabase/schema.sql`.
2. Create a Cloudflare Turnstile widget for `cromorph.com` (Managed mode).
3. In Railway → Variables, set:

| Variable | Value |
| --- | --- |
| `SUPABASE_URL` | Project URL, e.g. `https://xxxx.supabase.co` |
| `SUPABASE_SECRET_KEY` | Supabase secret key (`sb_secret_…`) or legacy `service_role` key. Server only. |
| `TURNSTILE_SECRET_KEY` | Turnstile secret key |
| `PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key |
| `IP_HASH_SALT` | 32+ random characters (`openssl rand -hex 32`) |
| `ADMIN_PASSWORD` | 16+ characters; sign in at `/discuss/admin` with any username |
| `PUBLIC_FORUM_OPEN` | `true` to open the forum to everyone (redeploy) |

Privacy: no accounts, no cookies, no IP addresses stored. A daily-salted HMAC of the IP is kept for 24 hours for rate limits and report de-duplication. Row Level Security is on for every table; the public role can only read visible posts.

Local development: `FORUM_MEMORY=1 npm run dev` uses an in-memory store (admin password `dev-admin-password`).

### Blog

Articles live in `src/content/blog/`, one Markdown file each; the file name is the URL (`lean-notes.md` → `/blog/lean-notes`). Front matter: `title`, `description`, `date`, optional `updated` and `tags`, and `draft`. Drafts (`draft: true`) show in `npm run dev` only and are never built for the live site. Maths in `$…$` / `$$…$$`; Lean code in a ` ```lean4 ` block. RSS: `/blog/rss.xml`.
