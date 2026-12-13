# PaySplit

[![CI](https://github.com/maleficboss/paysplit/actions/workflows/ci.yml/badge.svg)](https://github.com/maleficboss/paysplit/actions/workflows/ci.yml)

PaySplit routes a confirmed salary payment into savings wallets and transfers to beneficiaries, following rules the user sets. Every movement is recorded in a double-entry ledger. Built for the Talent Nation full-stack assessment.

> **Status: block 1 of 4.** Money helpers, the split engine, the double-entry ledger, the database schema and Supabase sign-up, sign-in, email verification, password reset and the profile step are in. KYC, Paystack payments and the Figma screens follow.

- Live app: _coming soon_
- Demo video: _coming soon_
- Tool choices: [docs/tool-choice.md](docs/tool-choice.md)
- Architecture: [docs/architecture.md](docs/architecture.md)

## Repository layout

```
apps/web/            Next.js (App Router) + Tailwind: user app, admin area (/admin), API (/api/v1)
packages/core/       money, ledger, split engine, provider ports. No framework or vendor imports (lint-enforced)
packages/providers/  Dojah, Paystack and Resend adapters, behind the ports in core
packages/db/         Drizzle schema and migrations for Supabase Postgres
docs/                architecture.md, tool-choice.md
.github/workflows/   ci.yml (lint, typecheck, test), sweep.yml (15-minute sweep)
```

## Getting started

Requires Node 22.12+ and pnpm 10 (`corepack enable` picks the pinned version).

```bash
pnpm install
cp .env.example apps/web/.env.local   # then fill in values; never commit them
pnpm dev                              # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `pnpm dev` | Runs the web app locally |
| `pnpm lint` | ESLint across the workspace |
| `pnpm typecheck` | TypeScript in every package |
| `pnpm test` | Vitest: money, split engine and ledger unit tests, plus database tests that run the real migrations on PGlite |
| `pnpm build` | Production build of the web app |
| `pnpm db:generate` | Generates a migration after a schema change |
| `pnpm db:migrate` | Applies migrations to Supabase (reads `DATABASE_URL_DIRECT` from `apps/web/.env.local`) |

`GET /api/health` returns `{"status":"ok"}` once the app is up.

## Money rules

- Amounts are integer kobo in a `bigint` everywhere (100 kobo = ₦1). There is no float maths on money. See [`packages/core/src/money.ts`](packages/core/src/money.ts).
- Percentages are whole basis points (1% = 100 bps). A percentage share rounds down to the kobo, so a split never over-allocates. The remainder stays in the salary account.
- The split engine is a pure function: priority 1 runs first, ties go to the earlier-created rule, percentages come from the original salary, and a rule is funded in full or skipped as "Skipped — Insufficient Funds". The remainder stays in the salary account.
- Every movement is a balanced, append-only journal in a double-entry ledger. Balances are summed from postings, never stored.
- Unique constraints stop double payments: one salary payment per provider reference, one split run per payment, one automatic run per pay cycle, one transfer per idempotency key and one webhook per event id.

Details: [docs/architecture.md](docs/architecture.md).

## Supabase setup

1. **Database:** set `DATABASE_URL_DIRECT` (session pooler, port 5432) and run `pnpm db:migrate`, or add it as the GitHub Actions secret `DATABASE_URL_DIRECT` and CI applies migrations on every push to `main`.
2. **Authentication → URL Configuration:** Site URL is the live URL. Add `https://<your-app>.vercel.app/**` and `http://localhost:3000/**` to Redirect URLs.
3. **Authentication → Sign In / Providers → Email:** keep "Confirm email" on. Set the minimum password length to 8 and require lowercase, uppercase, digits and symbols, to match the form.
4. **Email delivery:** Supabase's built-in sender only delivers to members of the Supabase project's team. To let anyone sign up, set a custom SMTP sender under Authentication → Emails → SMTP Settings. To offer a code as well as a link, add `{{ .Token }}` to the "Confirm signup" template; the verify page accepts either.

## Secrets

Real values live only in `apps/web/.env.local` and in Vercel's environment variables. `.env.example` lists the names. Variables named `NEXT_PUBLIC_*` reach the browser, so they never hold a secret.

## Known gaps

_Filled in before hand-in._
