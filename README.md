# PaySplit

[![CI](https://github.com/maleficboss/paysplit/actions/workflows/ci.yml/badge.svg)](https://github.com/maleficboss/paysplit/actions/workflows/ci.yml)

PaySplit routes a confirmed salary payment into savings wallets and transfers to beneficiaries, following rules the user sets. Every movement is recorded in a double-entry ledger. Built for the Talent Nation full-stack assessment.

> **Status: day-0 scaffold.** The money helpers and CI are in place. The ledger, split engine, KYC, payments and screens follow on days 1 to 4.

- Live app: _coming soon_
- Demo video: _coming soon_
- Tool choices: [docs/tool-choice.md](docs/tool-choice.md)
- Architecture: [docs/architecture.md](docs/architecture.md)

## Repository layout

```
apps/web/            Next.js (App Router) + Tailwind: user app, admin area (/admin), API (/api/v1)
packages/core/       money, ledger, split engine, provider ports. No framework or vendor imports (lint-enforced)
packages/providers/  Dojah, HePaid, Paystack and Resend adapters, behind the ports in core
packages/db/         Drizzle schema and migrations for Supabase Postgres
scripts/             one-off scripts, such as the HePaid spike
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
| `pnpm test` | Vitest unit tests (money now; ledger and split engine next) |
| `pnpm build` | Production build of the web app |
| `pnpm spike:hepaid` | Creates one HePaid test virtual account (reads `apps/web/.env.local`) |

`GET /api/health` returns `{"status":"ok"}` once the app is up.

## Money rules

- Amounts are integer kobo in a `bigint` everywhere (100 kobo = ₦1). There is no float maths on money. See [`packages/core/src/money.ts`](packages/core/src/money.ts).
- Percentages are whole basis points (1% = 100 bps). A percentage share rounds down to the kobo, so a split never over-allocates. The remainder stays in the salary account.
- The ledger, split engine and idempotency rules are documented here as they land.

## Secrets

Real values live only in `apps/web/.env.local` and in Vercel's environment variables. `.env.example` lists the names. Variables named `NEXT_PUBLIC_*` reach the browser, so they never hold a secret.

## Known gaps

_Filled in before hand-in._
