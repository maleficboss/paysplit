import { formatNaira, formatPercent } from "@paysplit/core";
import { getExecution, getPayinTarget, listAdminPayins, listUserSalaryForAdmin } from "@paysplit/db";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AutoRefresh } from "@/components/auto-refresh";
import { SplitBreakdown } from "@/components/split-breakdown";
import { Card, EmptyState, Money, StatusPill, formatDate } from "@/components/ui";
import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { DEMO_BANK } from "@/lib/providers";
import { PayinForm } from "./payin-form";

export const metadata: Metadata = { title: "User · PaySplit Admin" };

/**
 * FR-30, FR-32: a user's verification, salary account and active rules, the
 * test pay-in, and the resulting split breakdown. Nothing is shown as
 * received or split until Paystack's webhook has been processed.
 */
export default async function AdminUserPage(props: PageProps<"/admin/users/[id]">) {
  const { id } = await props.params;
  await requireAdmin(`/admin/users/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = getDb();
  const target = await getPayinTarget(db, id);
  if (!target) notFound();
  const [payins, salary] = await Promise.all([listAdminPayins(db, id), listUserSalaryForAdmin(db, id)]);
  const open = payins.find((p) => p.payin.status === "awaiting_payment");
  const latestRun = payins.find((p) => p.execution)?.execution;
  const run = latestRun ? await getExecution(db, latestRun.id) : null;
  const { profile, account } = target;

  return (
    <>
      <Link href="/admin" className="text-sm font-semibold text-primary-700 underline-offset-2 hover:underline">← All users</Link>
      <h1 className="text-2xl font-bold text-gray-850">{`${profile.firstName} ${profile.lastName}`.trim() || profile.email}</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Verification and salary account">
          <dl className="grid gap-2 text-sm">
            <div className="flex items-center gap-2"><dt className="text-gray-700">KYC:</dt><dd><StatusPill status={profile.kycStatus} /></dd></div>
            <div className="flex items-center gap-2"><dt className="text-gray-700">Salary account:</dt><dd><StatusPill status={account?.status ?? "none"} /></dd></div>
            {account?.accountNumber ? (
              <div><dt className="text-gray-700">Pay into</dt><dd className="font-semibold">{account.accountNumber} · {account.bankName} · {account.accountName}</dd></div>
            ) : null}
          </dl>
        </Card>
        <Card title="Active split rules">
          {target.activeRules.length === 0 ? (
            <EmptyState title="No active rules">A pay-in will be recorded, and the salary stays in the salary account.</EmptyState>
          ) : (
            <ol className="flex flex-col gap-2 text-sm">
              {target.activeRules.map((r) => (
                <li key={r.id} className="flex justify-between border-b border-gray-150 py-1.5">
                  <span>P{r.priority} · {r.name} ({r.destinationType})</span>
                  <span className="tabular-nums">{r.method === "fixed" ? formatNaira(r.amountKobo ?? 0n) : `${formatPercent(r.percentBps ?? 0)} of salary`}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      <Card title="Test salary pay-in">
        {!target.eligible ? (
          <p role="status" className="text-gray-800">
            Not eligible: {profile.kycStatus !== "approved" ? "the user's identity is not verified." : "the user has no active salary account."}
          </p>
        ) : open ? (
          <div className="flex flex-col gap-3">
            <p className="font-semibold text-gray-850">
              Waiting for Paystack to confirm <Money kobo={open.payin.amountKobo} />.
            </p>
            <ol className="list-decimal space-y-1 pl-5 text-sm text-gray-800">
              <li>
                Open the Paystack demo bank: <a href={DEMO_BANK.url} target="_blank" rel="noreferrer" className="font-semibold text-primary-700 underline">{DEMO_BANK.url}</a>
              </li>
              <li>Sign in with demo account <strong>{DEMO_BANK.accountNumber}</strong> and PIN <strong>{DEMO_BANK.pin}</strong> (Paystack&apos;s public test values).</li>
              <li>
                Transfer <strong>{formatNaira(open.payin.amountKobo)}</strong> to <strong>{account?.accountNumber}</strong> ({account?.bankName}).
              </li>
              <li>Paystack sends charge.success to PaySplit. The split appears below once it is processed.</li>
            </ol>
            <AutoRefresh label="Waiting for the payment." />
            <PayinForm userId={id} />
          </div>
        ) : (
          <PayinForm userId={id} />
        )}
      </Card>

      {run ? <SplitBreakdown run={run} /> : null}

      <Card title="Salary transactions">
        {salary.length === 0 ? (
          <EmptyState title="No salary received yet" />
        ) : (
          <ul className="flex flex-col gap-2 text-sm">
            {salary.map(({ payment, execution }) => (
              <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-150 py-2">
                <span>
                  <Money kobo={payment.amountKobo} /> · {formatDate(payment.paidAt)} · ref {payment.providerReference}
                  {payment.livemode ? "" : " · test mode"}
                </span>
                {execution ? (
                  <span className="flex items-center gap-2"><StatusPill status={execution.status} /> {execution.trigger === "automatic" ? "automatic" : "Run Now"}</span>
                ) : (
                  <StatusPill status="awaiting_payment" label="Not split: same pay cycle, waits for Run Now" />
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Pay-in history">
        {payins.length === 0 ? (
          <EmptyState title="No test pay-ins for this user" />
        ) : (
          <ul className="flex flex-col gap-2 text-sm">
            {payins.map(({ payin, payment, execution, admin }) => (
              <li key={payin.id} className="flex flex-wrap justify-between gap-2 border-b border-gray-150 py-2">
                <span>
                  {formatDate(payin.createdAt)} · submitted <Money kobo={payin.amountKobo} />
                  {payment ? <> · confirmed <Money kobo={payment.amountKobo} /> (ref {payment.providerReference})</> : null} · by {admin?.firstName ?? "admin"}
                </span>
                <span className="flex gap-2"><StatusPill status={payin.status} />{execution ? <StatusPill status={execution.status} /> : null}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
