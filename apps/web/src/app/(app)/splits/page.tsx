import { formatNaira, formatPercent, SKIP_REASON_LABEL } from "@paysplit/core";
import { listExecutions, listSalaryPayments, previewRunNow } from "@paysplit/db";
import type { Metadata } from "next";
import Link from "next/link";
import { Card, EmptyState, Money, StatusPill, formatDate } from "@/components/ui";
import { requireVerifiedUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ConfirmRunNow } from "./confirm-run-now";

export const metadata: Metadata = { title: "Splits · PaySplit" };

/**
 * FR-18 Run Now with a preview before confirming, and FR-20 split history.
 * The preview moves no money; confirming re-plans on the server and refuses
 * if anything changed since this page was rendered.
 */
export default async function SplitsPage() {
  const user = await requireVerifiedUser("/splits");
  const db = getDb();
  const [preview, runs, payments] = await Promise.all([previewRunNow(db, user.id), listExecutions(db, user.id), listSalaryPayments(db, user.id)]);

  return (
    <>
      <h1 className="text-2xl font-bold text-gray-850">Splits</h1>
      <Card title="Run Now">
        {!preview.eligible ? (
          <EmptyState title="Nothing to split right now">
            <p>{preview.message}</p>
            <p className="mt-1">
              Free in your salary account: <Money kobo={preview.freeKobo} />
            </p>
          </EmptyState>
        ) : (
          <>
            <p className="text-gray-800">
              Review this split of the salary payment of <strong>{formatNaira(preview.payment.amountKobo)}</strong> received {formatDate(preview.payment.paidAt)}. Nothing moves
              until you confirm.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <caption className="sr-only">Expected allocations</caption>
                <thead className="text-gray-700">
                  <tr>
                    <th scope="col" className="py-2 pr-3">Order</th>
                    <th scope="col" className="py-2 pr-3">Rule and destination</th>
                    <th scope="col" className="py-2 pr-3">Rule</th>
                    <th scope="col" className="py-2 pr-3 text-right">Requested</th>
                    <th scope="col" className="py-2 pr-3 text-right">Available</th>
                    <th scope="col" className="py-2">Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.plan.allocations.map((a) => (
                    <tr key={a.ruleId} className="border-t border-gray-150">
                      <td className="py-2 pr-3">{a.position}</td>
                      <td className="py-2 pr-3">
                        {a.ruleName} → {preview.destinationNames[a.ruleId]} <span className="text-gray-700">({a.destinationType})</span>
                      </td>
                      <td className="py-2 pr-3">
                        P{a.priority} · {a.allocation.method === "fixed" ? "Fixed" : formatPercent(a.allocation.basisPoints)}
                      </td>
                      <td className="py-2 pr-3 text-right tabular-nums">{formatNaira(a.requestedKobo)}</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{formatNaira(a.availableKobo)}</td>
                      <td className="py-2">{a.outcome === "allocated" ? <StatusPill status="successful" label="Will allocate" /> : <StatusPill status="skipped" label={SKIP_REASON_LABEL[a.skipReason!]} />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              <div><dt className="text-gray-700">To wallets</dt><dd className="font-semibold">{formatNaira(preview.plan.totalToWalletsKobo)}</dd></div>
              <div><dt className="text-gray-700">To beneficiaries</dt><dd className="font-semibold">{formatNaira(preview.plan.totalToBeneficiariesKobo)}</dd></div>
              <div><dt className="text-gray-700">Total allocated</dt><dd className="font-semibold">{formatNaira(preview.plan.totalAllocatedKobo)}</dd></div>
              <div><dt className="text-gray-700">Stays in salary account</dt><dd className="font-semibold">{formatNaira(preview.plan.remainderKobo)}</dd></div>
            </dl>
            <ConfirmRunNow salaryPaymentId={preview.payment.id} planHash={preview.planHash} />
          </>
        )}
      </Card>

      <Card title="Split history">
        {runs.length === 0 ? (
          <EmptyState title="No splits yet">Your first split runs when your salary arrives.</EmptyState>
        ) : (
          <ul className="flex flex-col gap-3">
            {runs.map(({ execution: e, payment: p }) => (
              <li key={e.id}>
                <Link href={`/splits/${e.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-150 p-4 hover:bg-offwhite-50 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none">
                  <span>
                    <span className="font-semibold text-gray-850">{formatDate(e.startedAt)}</span>{" "}
                    <span className="text-sm text-gray-700">· {e.trigger === "automatic" ? "Automatic" : "Run Now"} · salary {formatNaira(p.amountKobo)}</span>
                  </span>
                  <span className="flex items-center gap-3 text-sm">
                    <span>Allocated {formatNaira(e.totalAllocatedKobo)}</span>
                    <StatusPill status={e.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Salary received">
        {payments.length === 0 ? (
          <EmptyState title="No salary received yet">Share your salary account details with your employer from the dashboard.</EmptyState>
        ) : (
          <ul className="flex flex-col gap-2 text-sm">
            {payments.map(({ payment: p, executionId, executionStatus }) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-150 py-2">
                <span>
                  <strong><Money kobo={p.amountKobo} sign="always" /></strong> · {formatDate(p.paidAt)} · {p.senderName ?? "Unknown sender"}
                  {!p.livemode ? <span className="ml-2 text-gray-700">(test mode)</span> : null}
                </span>
                {executionId ? <StatusPill status={executionStatus ?? "pending"} /> : <StatusPill status="awaiting_payment" label="Not split yet: use Run Now" />}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
