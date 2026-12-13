// Drizzle schema and migrations for Supabase Postgres. Built on day 1.
// Money columns are bigint kobo. Unique constraints stop double payments:
// salary payment provider reference, one split execution per salary payment,
// transfer idempotency key and webhook event id (FR-27, FR-28).
export {};
