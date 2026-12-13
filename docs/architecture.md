# Architecture

_Stub. Filled in as the ledger, split engine and provider adapters land._

## Boundaries

```
apps/web  ──▶  packages/providers  ──▶  packages/core
   │                                       ▲
   └──────────▶  packages/db  ─────────────┘
```

- `packages/core` holds money, the double-entry ledger, the split engine and the provider ports (`VerificationProvider`, `PaymentProvider`). It imports nothing but itself, and ESLint fails the build if it does.
- `packages/providers` implements the ports for Dojah, HePaid, Paystack and Resend.
- `packages/db` holds the Drizzle schema. Unique constraints back idempotency: one salary payment per provider reference, one split execution per salary payment, one transfer per idempotency key, one webhook event per event id.
- `apps/web` wires it together: pages, the admin area and the `/api/v1` routes, including the webhooks and the sweep endpoint.
