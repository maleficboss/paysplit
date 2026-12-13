# Tool choices

_Draft from day 0. Updated to what was actually used before hand-in._ Every tool has a free tier.

| Layer | Choice | Why |
| --- | --- | --- |
| Language | TypeScript | One language for the web app, API and scripts, with types on every money value. |
| Monorepo | pnpm workspaces | Fast installs, strict dependency isolation, and Vercel detects it with no setup. Turborepo isn't needed at this size. |
| Web app and API | Next.js 16 (App Router) | One deploy serves the pages, the admin area and the `/api/v1` routes. |
| Styling | Tailwind CSS 4 | The Figma colours become theme tokens, and the default palette is removed so only Figma colours can be used. |
| Core engine | `packages/core`, plain TypeScript | The ledger, split engine and ports have no framework or vendor code, so they are easy to test, and lint enforces the boundary. |
| Money type | `bigint` kobo | Integer minor units with no way to hold a fraction, so no float errors. Fits Postgres `bigint`. |
| Database | Supabase Postgres + Drizzle ORM | Managed Postgres with typed queries and SQL migrations. Unique constraints enforce idempotency. |
| Sign-in | Supabase Auth | Real email and password sign-up, email verification and password reset. |
| KYC | Dojah sandbox | BVN or NIN lookup plus a selfie check, with predictable free test data. |
| Payments | HePaid (test), Paystack (test) as fallback | Virtual accounts, transfers and signed webhooks, both behind one `PaymentProvider` port. The HePaid spike decides which holds salary accounts. |
| Email | Resend | Free tier and a simple API; also used as Supabase Auth's SMTP. |
| Validation and API docs | Zod + an OpenAPI generator | One schema validates input and documents `/api/v1/openapi.json`. |
| Tests | Vitest | Fast TypeScript unit tests for money, the ledger and the split engine. |
| Errors | Sentry | Free error tracking, which the scope grades. |
| Hosting | Vercel Hobby | Functions don't sleep, so webhooks get a reply within HePaid's 10-second limit. |
| Scheduler | Vercel Cron + GitHub Actions | Hobby cron runs once a day; a GitHub Actions job calls the sweep every 15 minutes. |
| CI | GitHub Actions | Lint, typecheck and tests on every pull request; free for public repos. |
