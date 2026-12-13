/**
 * HePaid spike: can we create a Naira (NGN) virtual account in HePaid test mode?
 *
 * It answers context risk #1 before day 2 commits to a salary-account provider
 * (FR-07). It makes two calls:
 *   1. GET  /product           read-only: confirms the key is a Test-mode secret key.
 *   2. POST /virtual-accounts  creates ONE test virtual account, then prints the response.
 *
 * Run it locally (it reads apps/web/.env.local):
 *   pnpm spike:hepaid
 *
 * Environment:
 *   HEPAID_SECRET_KEY  required. Must be a test key (hp_test_sk_…). Never printed.
 *   HEPAID_BASE_URL    optional. Defaults to the HePaid test server.
 *   HEPAID_SPIKE_BVN   optional. An 11-digit TEST BVN; never use a real person's BVN.
 *
 * Exit codes: 0 = NGN accounts work, 2 = they don't (use the Paystack fallback), 1 = error.
 */
import { randomUUID } from "node:crypto";

const DEFAULT_BASE_URL = "https://hepaid-be-dev-14573850302.europe-west1.run.app/v1";
const DEFAULT_TEST_BVN = "22222222222"; // Dojah's published sandbox BVN; HePaid passes it to the gateway.

interface HePaidEnvelope {
  success: boolean;
  data?: unknown;
  error?: { code?: string; message?: string; details?: unknown } | null;
}

function fail(message: string): never {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

const secretKey = process.env.HEPAID_SECRET_KEY?.trim();
if (!secretKey) {
  fail("HEPAID_SECRET_KEY is not set. Add it to apps/web/.env.local (never commit it).");
}
if (!secretKey.startsWith("hp_test_sk_")) {
  fail("HEPAID_SECRET_KEY is not a test secret key (hp_test_sk_…). This spike only runs in test mode.");
}

const baseUrl = (process.env.HEPAID_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, "");
const bvn = process.env.HEPAID_SPIKE_BVN?.trim() || DEFAULT_TEST_BVN;
if (!/^\d{11}$/.test(bvn)) {
  fail("HEPAID_SPIKE_BVN must be exactly 11 digits.");
}

async function call(method: "GET" | "POST", path: string, body?: unknown) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${secretKey}`,
    Accept: "application/json",
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    // HePaid requires an Idempotency-Key on every POST. A fresh key per run is
    // right for a spike; real transfers derive the key from the instruction.
    headers["Idempotency-Key"] = `spike-${randomUUID()}`;
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? null : JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
  } catch (error) {
    fail(`Could not reach ${baseUrl}${path}: ${error instanceof Error ? error.message : String(error)}`);
  }

  const text = await response.text();
  let json: HePaidEnvelope | undefined;
  try {
    json = JSON.parse(text) as HePaidEnvelope;
  } catch {
    json = undefined;
  }

  console.log(`\n${method} ${path} → HTTP ${response.status}`);
  const replayed = response.headers.get("idempotent-replayed");
  if (replayed) console.log(`Idempotent-Replayed: ${replayed}`);
  console.log(json ? JSON.stringify(json, null, 2) : text);
  return { status: response.status, json };
}

console.log(`HePaid spike against ${baseUrl}`);
console.log("Key: hp_test_sk_… (set, not shown)");

// 1. Confirm the key and its mode before creating anything.
const product = await call("GET", "/product");
const productData = product.json?.data as { mode?: string; keyKind?: string } | undefined;
if (!product.json?.success) {
  fail(`The key check failed (${product.json?.error?.code ?? `HTTP ${product.status}`}). Check the key in the HePaid console.`);
}
if (productData?.mode !== "Test") {
  fail(`The key is in "${productData?.mode ?? "unknown"}" mode, not Test. Stopping without creating anything.`);
}

// 2. Create one NGN virtual account.
const reference = `paysplit_spike_${Date.now()}`;
const created = await call("POST", "/virtual-accounts", {
  reference,
  customer: { email: `spike+${Date.now()}@example.com`, name: "PaySplit Spike" },
  accountName: "PaySplit Spike",
  currency: "NGN",
  identity: { type: "Bvn", number: bvn },
  metadata: { purpose: "hepaid-test-mode-spike" },
});

const account = created.json?.data as
  | {
      id?: string;
      status?: string;
      mode?: string;
      gateway?: string;
      currency?: string;
      accounts?: { bankName?: string; accountNumber?: string; accountName?: string }[];
    }
  | undefined;
const code = created.json?.error?.code;

console.log("\n──────── Verdict ────────");
if (created.json?.success && account) {
  const numbers = (account.accounts ?? [])
    .map((a) => `${a.bankName ?? "?"} ${a.accountNumber ?? "?"} (${a.accountName ?? "?"})`)
    .join("; ");
  console.log(`✔ NGN virtual accounts work in HePaid test mode.`);
  console.log(`  id ${account.id}, status ${account.status}, gateway ${account.gateway}, currency ${account.currency}`);
  console.log(`  accounts: ${numbers || "none listed yet"}`);
  if (account.status === "Pending") {
    console.log("  The account is Pending: check it again with GET /virtual-accounts/{id} before relying on it.");
  }
  console.log("\nNext question for HePaid: how do we send a test credit so virtual_account.credited fires?");
  console.log("No simulate-pay-in endpoint is documented; the admin test pay-in (FR-32) depends on the answer.");
  process.exit(0);
}

switch (code) {
  case "no_gateway_available":
    console.log("✖ HePaid cannot reserve NGN accounts in test mode. Switch salary accounts to the Paystack fallback.");
    break;
  case "identity_required":
    console.log("✖ The gateway wants a BVN or NIN it accepts. Try another test BVN with HEPAID_SPIKE_BVN, or ask HePaid for test identities.");
    break;
  case "gateway_refused":
    console.log(`✖ The gateway refused the account: ${created.json?.error?.message ?? "no reason given"}.`);
    break;
  case "virtual_accounts_not_available_for_split":
  case "product_disabled":
    console.log(`✖ The HePaid product is not set up for virtual accounts (${code}). Check the console or ask HePaid.`);
    break;
  default:
    console.log(`✖ Unexpected result (${code ?? `HTTP ${created.status}`}). Share the output above (it holds no secrets).`);
    process.exit(1);
}
process.exit(2);
