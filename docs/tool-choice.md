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
| Database | Supabase Postgres + Drizzle ORM 0.45 + postgres.js 3 | Managed Postgres with typed queries and SQL migrations. Unique constraints and triggers enforce idempotency and the ledger rules. postgres.js 3 because Drizzle 0.45 is built against it. |
| Database tests | PGlite | Real Postgres compiled to WebAssembly, so CI runs the actual migrations and constraint tests with no database server or secrets. |
| Sign-in | Supabase Auth + `@supabase/ssr` | Real email and password sign-up, email verification and password reset, with the session in secure cookies that Server Actions and the proxy can read. |
| Phone numbers | libphonenumber-js | Validates a number against the chosen country's numbering plan and stores it as E.164 (FR-03). |
| KYC | Dojah sandbox | BVN or NIN lookup, a liveness check and a selfie-to-record face match, with free, predictable test data (NIN 70123456789, BVN 22222222222). Behind the `VerificationProvider` port. |
| Encryption at rest | Node `crypto`, AES-256-GCM | The BVN or NIN must be sent again at the liveness step, so it is stored sealed with a server-only key rather than in plain text. No extra service. |
| Payments | Paystack test mode | Dedicated virtual accounts per user (`test-bank`), salary pay-ins from Paystack's demo bank arriving as signed `charge.success` webhooks, and transfers whose `reference` is our idempotency key. Behind the `PaymentProvider` port. Dr Praise's choice over HePaid. |
| Email | Resend | Free tier and a simple API; also used as Supabase Auth's SMTP. |
| Validation and API docs | Zod 4 + an OpenAPI generator | One schema validates input and documents `/api/v1/openapi.json`. |
| Tests | Vitest | Fast TypeScript unit tests for money, the ledger and the split engine. |
| Errors | Sentry | Free error tracking, which the scope grades. |
| Hosting | Vercel Hobby | Functions don't sleep, so webhooks get a fast reply (Paystack retries a delivery that takes more than 30 seconds in test mode). |
| Scheduler | Vercel Cron + GitHub Actions | Hobby cron runs once a day; a GitHub Actions job calls the sweep every 15 minutes. |
| CI | GitHub Actions | Lint, typecheck and tests on every push, then applies database migrations on main; free for public repos. |
