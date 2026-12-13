# Architecture

_Filled in as each block lands. Block 1: ledger, split engine, schema, auth._

## Boundaries

```
apps/web  ──▶  packages/providers  ──▶  packages/core
   │                                       ▲
   └──────────▶  packages/db  ─────────────┘
```

- `packages/core` holds money, the double-entry ledger, the split engine and (from block 2) the provider ports (`VerificationProvider`, `PaymentProvider`). It imports nothing but itself, and ESLint fails the build if it does.
- `packages/providers` implements the ports for Dojah, Paystack and Resend.
- `packages/db` holds the Drizzle schema, migrations and the ledger store.
- `apps/web` wires it together: pages, the admin area and the `/api/v1` routes, including the webhooks and the sweep endpoint.

## Money

Every amount is a `bigint` of kobo, in TypeScript and in Postgres. Percentages are integer basis points (1% = 100). There is no float anywhere on the money path.

## Split engine (`packages/core/src/split-engine.ts`)

`planSplit({ salaryKobo, availableKobo, rules })` is a pure function. It reads no clock, database or provider.

1. Keep only active rules. Reject invalid ones (priority outside 1–10, 0% or more than 100%, a zero fixed amount, two rules for one destination).
2. Sort by priority ascending, then `createdAt` (earlier first), then id.
3. For each rule, the requested amount is the fixed amount, or `floor(salary × bps / 10,000)` of the **original** salary.
4. If the requested amount fits in what is left, allocate all of it. Otherwise skip the rule as "Skipped — Insufficient Funds", recording requested and available amounts. There are no partial payments. Later rules are still tried.
5. Whatever is left is the remainder. It stays in the salary account.

Rounding always goes down to the kobo, so the total can never exceed the funds available. The engine re-checks that invariant and throws rather than return a plan that over-allocates.

`assertCanActivate(rule, activeRules)` refuses to activate or resume a percentage rule when the active percentage rules would add up to more than 100%, since they could never all be funded. Fixed amounts aren't checked at activation: the salary is unknown until it arrives, and the engine skips what doesn't fit.

## Ledger (`packages/core/src/ledger.ts`, `packages/db`)

| Account | Type | Holds |
| --- | --- | --- |
| `system:paystack:settlement` | asset | Cash PaySplit holds at Paystack |
| `user:<id>:salary` | liability | The user's salary account balance |
| `wallet:<id>` | liability | One wallet's balance |
| `user:<id>:transfer_clearing` | liability | Money committed to transfers awaiting Paystack's answer |

| Movement | Debit | Credit |
| --- | --- | --- |
| Salary received | settlement | salary |
| Wallet allocation | salary | wallet |
| Transfer sent (pending) | salary | clearing |
| Transfer succeeded | clearing | settlement |
| Transfer failed | clearing | salary |
| Transfer reversed after success | settlement | salary |

- Each journal has a unique reference derived from its source (for example `salary_received:paystack:<reference>`), so a replayed event collides instead of posting twice.
- Postgres enforces the rules again: a deferred trigger rejects any journal whose debits and credits differ, and triggers reject UPDATE, DELETE and TRUNCATE on journals and postings.
- Balances are never stored. They are summed from postings (`getBalances`).
- Pending transfers sit in clearing, so the salary balance is exactly the money free to allocate. Funds can't be split twice.

## Idempotency (FR-28)

| Guard | Constraint |
| --- | --- |
| One record per salary payment | `salary_payments (provider, provider_reference)` unique |
| One split run per salary payment | `split_executions (salary_payment_id)` unique |
| One automatic run per pay cycle | `split_executions (user_id, pay_cycle) WHERE trigger = 'automatic'` unique |
| One transfer per idempotency key | `transfers (idempotency_key)` unique; the key is sent as Paystack's transfer `reference` |
| Never two live transfers for one instruction | `transfers (allocation_id) WHERE status IN ('pending','retrying','success')` unique |
| One record per webhook event | `webhook_events (source, event_id)` unique. Paystack sends no event id, so the adapter derives one from the event type and object id |
| One journal per movement | `journals (reference)` unique |

## Auth (FR-01 to FR-03)

- Supabase Auth with email and password. Email confirmation is required before a session exists.
- Forms post to Server Actions, which validate with Zod (the same rules show live in the browser) and call Supabase from the server.
- `/auth/confirm` turns an emailed link into a session: `?code=` from the default templates (same browser) or `?token_hash=&type=` from custom templates (any browser).
- `src/proxy.ts` refreshes the session cookie on each request and redirects signed-out users away from app pages. Pages re-check the user with `supabase.auth.getUser()` before reading data.
- A trigger on `auth.users` creates the `profiles` row. The profile step saves country and an E.164 phone number validated for that country.

## Data access

Row-level security is enabled on every table with no policies, and the `anon` and `authenticated` roles have no grants. The browser can't query tables through the Supabase Data API at all. All reads and writes go through the app server, which scopes every query to the signed-in user.
