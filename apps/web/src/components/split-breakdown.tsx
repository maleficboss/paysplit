import { formatNaira, formatPercent, SKIP_REASON_LABEL } from "@paysplit/core";
import type { getExecution } from "@paysplit/db";
import { ActionButton } from "@/components/action-button";
import { Card, StatusPill, formatDate } from "@/components/ui";

type Run = NonNullable<Awaited<ReturnType<typeof getExecution>>>;

/**
 * A run's breakdown (FR-20, FR-32): each rule's requested and allocated
 * amount, status or skip reason, and the remaining salary. Pending and failed
 * transfers show their latest status, never "successful" before it is.
 */
export function SplitBreakdown({ run, retry = false }: { run: Run; retry?: boolean }) {
  const { execution: e, payment: p, allocations } = run;
  const settled = (status: string) => allocations.filter((a) => a.allocation.status === status).reduce((s, a) => s + a.allocation.allocatedKobo, 0n);
  return (
    <Card title={`Split of ${formatNaira(p.amountKobo)} on ${formatDate(e.startedAt)}`} actions={<StatusPill status={e.status} />}>
      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
        <div><dt className="text-gray-700">Trigger</dt><dd className="font-semibold">{e.trigger === "automatic" ? "Automatic (salary received)" : "Run Now"}</dd></div>
        <div><dt className="text-gray-700">Salary received</dt><dd className="font-semibold">{formatNaira(p.amountKobo)}{p.livemode ? "" : " (test mode)"}</dd></div>
        <div><dt className="text-gray-700">Available to split</dt><dd className="font-semibold">{formatNaira(e.availableKobo)}</dd></div>
        <div><dt className="text-gray-700">Allocated successfully</dt><dd className="font-semibold">{formatNaira(settled("successful"))}</dd></div>
        <div><dt className="text-gray-700">Pending confirmation</dt><dd className="font-semibold">{formatNaira(settled("pending"))}</dd></div>
        <div><dt className="text-gray-700">Remaining in salary account</dt><dd className="font-semibold">{formatNaira(e.remainderKobo + settled("failed"))}</dd></div>
      </dl>
      <p className="text-xs text-gray-700">
        Provider reference {p.providerReference} · run {e.reference}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">Allocation breakdown</caption>
          <thead className="text-gray-700">
            <tr>
              <th scope="col" className="py-2 pr-3">Priority</th>
              <th scope="col" className="py-2 pr-3">Rule</th>
              <th scope="col" className="py-2 pr-3">Destination</th>
              <th scope="col" className="py-2 pr-3 text-right">Requested</th>
              <th scope="col" className="py-2 pr-3 text-right">Allocated</th>
              <th scope="col" className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {allocations.map(({ allocation: a, transfers }) => {
              const latest = transfers.at(-1);
              return (
                <tr key={a.id} className="border-t border-gray-150 align-top">
                  <td className="py-3 pr-3">{a.priority}</td>
                  <td className="py-3 pr-3">
                    {a.ruleName}
                    <span className="block text-xs text-gray-700">{a.method === "fixed" ? "Fixed" : `${formatPercent(a.percentBps ?? 0)} of salary`}</span>
                  </td>
                  <td className="py-3 pr-3">
                    {a.destinationName} <span className="text-gray-700">({a.destinationType})</span>
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums">{formatNaira(a.requestedKobo)}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{a.status === "skipped" ? formatNaira(0n) : formatNaira(a.allocatedKobo)}</td>
                  <td className="py-3">
                    <div className="flex flex-col gap-1">
                      <StatusPill status={a.status} label={a.status === "skipped" ? SKIP_REASON_LABEL[a.skipReason ?? "insufficient_funds"] : undefined} />
                      {a.status === "skipped" ? (
                        <span className="text-xs text-gray-700">Available when its turn came: {formatNaira(a.availableKobo)}</span>
                      ) : null}
                      {transfers.map((t) => (
                        <span key={t.id} className="text-xs text-gray-700">
                          Attempt {t.attempt}: {t.status}
                          {t.failureReason ? ` · ${t.failureReason}` : ""} · ref {t.idempotencyKey}
                        </span>
                      ))}
                      {retry && latest && (latest.status === "failed" || latest.status === "reversed") ? (
                        <ActionButton path={`/transfers/${latest.id}/retry`} busyLabel="Retrying…" variant="secondary" confirmText={`Send ${formatNaira(latest.amountKobo)} again to ${a.destinationName} as a new transfer?`}>
                          Retry transfer
                        </ActionButton>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
