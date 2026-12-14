# PaySplit

[![CI](https://github.com/maleficboss/paysplit/actions/workflows/ci.yml/badge.svg)](https://github.com/maleficboss/paysplit/actions/workflows/ci.yml)

PaySplit routes a confirmed salary payment into savings wallets and transfers to beneficiaries, following rules the user sets. Every movement is recorded in a double-entry ledger. Built for the Talent Nation full-stack assessment.

> **Status: block 2 of 4.** Sign-up and the profile step, Dojah KYC (BVN or NIN plus a liveness selfie) enforced on the backend, Paystack salary accounts, the signed salary webhook that records the payment and runs the split once, beneficiary transfers with idempotency keys and reconciliation, Run Now with a preview, and a minimal admin area with a test pay-in. Pages use an interim layout; the Figma screens follow in block 3.

- Live app: https://paysplit-zeta.vercel.app (admin: `/admin/sign-in`)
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

1. **Database:** set `DATABASE_URL` in Vercel to the **session pooler** string (port 5432), not the transaction pooler (6543), which stalls postgres.js queries until the function times out. Set `DATABASE_URL_DIRECT` (the same session pooler string) and run `pnpm db:migrate`, or add it as the GitHub Actions secret `DATABASE_URL_DIRECT` and CI applies migrations on every push to `main`.
2. **Authentication → URL Configuration:** Site URL is the live URL. Add `https://<your-app>.vercel.app/**` and `http://localhost:3000/**` to Redirect URLs.
3. **Authentication → Sign In / Providers → Email:** keep "Confirm email" on. Set the minimum password length to 8 and require lowercase, uppercase, digits and symbols, to match the form.
4. **Email delivery:** Supabase's built-in sender only delivers to members of the Supabase project's team. To let anyone sign up, set a custom SMTP sender under Authentication → Emails → SMTP Settings. To offer a code as well as a link, add `{{ .Token }}` to the "Confirm signup" template; the verify page accepts either.

## Paystack and Dojah setup (test mode)

1. **Vercel environment variables** (names are in `.env.example`): `PAYSTACK_SECRET_KEY`, `PAYSTACK_WEBHOOK_SECRET`, `DOJAH_APP_ID`, `DOJAH_SECRET_KEY`, `KYC_ENCRYPTION_KEY` (`openssl rand -base64 32`) and `CRON_SECRET`. Redeploy after adding them.
2. **Paystack dashboard, test mode:** set the webhook URL to `https://<your-app>.vercel.app/api/v1/webhooks/paystack` and copy the webhook signing secret (`whsec_…`) into `PAYSTACK_WEBHOOK_SECRET`. Turn off the transfer OTP, or transfers wait for approval.
3. **An admin:** sign up normally, then in the Supabase SQL editor run
   `insert into admin_users (user_id) select id from auth.users where email = 'you@example.com';`
4. **A test salary:** in `/admin`, open a verified user, enter the amount and start the pay-in. Then pay that amount from Paystack's demo bank (https://demobank.paystackintegrations.com, account 1230001644, PIN 0000) into the user's account number. Paystack sends `charge.success`, and the split appears on the page.
5. **No dedicated accounts on your Paystack business?** Paystack only creates dedicated virtual accounts for registered businesses that have completed go-live, and answers "Dedicated NUBAN is not available for your business" otherwise. The user's Paystack customer is still created, so the admin test pay-in falls back to a Paystack test checkout for that customer: start the pay-in, pay with test card 4084 0840 8408 4081 (any future expiry, CVV 408), and Paystack's `charge.success` runs the same split. The fallback only runs on a test key (`sk_test_…`), only counts a checkout PaySplit tagged in its metadata, never a live payment, and only while an admin pay-in is waiting. The demo uses this path.

**Dojah sandbox:** the sandbox returns mock results and approves any selfie. The KYC page refuses a nearly black or blank photo in the browser as a courtesy; with live keys, Dojah's liveness and face match decide.

## Secrets

Real values live only in `apps/web/.env.local` and in Vercel's environment variables. `.env.example` lists the names. Variables named `NEXT_PUBLIC_*` reach the browser, so they never hold a secret.

## Known gaps

_Filled in before hand-in._
