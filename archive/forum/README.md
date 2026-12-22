# Archived: anonymous forum

Built in December 2026 and archived before it was opened to the public. Nothing here is built or deployed.

What it was: one thread per claim, direction and glossary term, plus a General thread and a review thread for the Sound by Construction paper. No accounts, no cookies, no stored IP addresses (a daily-salted hash kept 24 hours for rate limits). Supabase with Row Level Security, Cloudflare Turnstile, a honeypot, a link allow-list that held other links for review, escaped text with safe KaTeX, three reports hid a post, and an admin page at `/discuss/admin` behind HTTP Basic auth with a pause switch.

## Restore

1. Move the folders back to the same paths under the repository root:
   - `src/lib/forum`, `src/components/forum`, `src/pages/discuss`, `src/components/DiscussThis.astro`
   - `tests/forum.test.ts`, `tests/e2e/forum.spec.ts`, `supabase/schema.sql`
2. Append `forum.css` to `src/styles/global.css`.
3. Restore the wiring it relied on (see git history of the commit that archived it):
   - `forumOpen` in `src/config.ts` (reads `PUBLIC_FORUM_OPEN`)
   - `<DiscussThis />` in `src/pages/research/[slug].astro` and `src/pages/learn/[slug].astro`
   - the forum lines on the home, About and Review pages
   - `tests/forum.test.ts` in the `test` script, and `env: { FORUM_MEMORY: '1', ADMIN_PASSWORD: 'e2e-admin-password-123' }` in `playwright.config.ts`
4. Set up Supabase (run `supabase/schema.sql`), a Turnstile widget, and the Railway variables `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `TURNSTILE_SECRET_KEY`, `PUBLIC_TURNSTILE_SITE_KEY`, `IP_HASH_SALT`, `ADMIN_PASSWORD`, then `PUBLIC_FORUM_OPEN=true` to open it.

Last passing state before archiving: 19 forum unit tests and the forum browser tests (posting, replies, held links, reports, admin, pause, Origin checks, axe).
