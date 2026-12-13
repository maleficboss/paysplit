import { createAdminPayin, getPayinTarget, listAdminPayins } from "@paysplit/db";
import { currentAdmin, handle, ok, readJson } from "@/lib/api";
import { getDb } from "@/lib/db";
import { DEMO_BANK } from "@/lib/providers";
import { adminPayinSchema } from "@/lib/schemas";

/** GET /api/v1/admin/payins?userId=: admin-initiated test pay-ins and their runs (FR-32). */
export function GET(request: Request) {
  return handle("GET /admin/payins", async () => {
    await currentAdmin();
    const userId = new URL(request.url).searchParams.get("userId") ?? undefined;
    return ok(await listAdminPayins(getDb(), userId));
  });
}

/**
 * POST /api/v1/admin/payins { userId, amount }: records the test pay-in and
 * returns where to pay it from. Paystack test mode has no API to credit a
 * dedicated account, so the admin pays from Paystack's demo bank; the
 * charge.success webhook then runs the normal split (FR-32).
 */
export function POST(request: Request) {
  return handle("POST /admin/payins", async () => {
    const admin = await currentAdmin();
    const input = await readJson(request, adminPayinSchema);
    const db = getDb();
    const payin = await createAdminPayin(db, admin.id, { userId: input.userId, amountKobo: input.amount });
    const target = await getPayinTarget(db, input.userId);
    return ok({ payin, payTo: { accountNumber: target?.account?.accountNumber, bankName: target?.account?.bankName, accountName: target?.account?.accountName }, demoBank: DEMO_BANK }, 201);
  });
}
