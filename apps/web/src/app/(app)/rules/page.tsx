import { formatNaira, formatPercent, summarizeRuleSet } from "@paysplit/core";
import { getOrCreateProfile, requireVerifiedUser } from "@/lib/auth";
import { listBeneficiaries, listRules, listWallets, toEngineRule } from "@paysplit/db";
import type { Metadata } from "next";
import { ActionButton } from "@/components/action-button";
import { Card, EmptyState, StatusPill } from "@/components/ui";
import { getDb } from "@/lib/db";
import { RuleForm } from "./rule-form";

export const metadata: Metadata = { title: "Split rules · PaySplit" };

/**
 * FR-14 to FR-17: create draft rules, review and activate, pause and resume.
 * Activation runs the KYC gate and the 100% check on the server. Interim
 * layout; block 3 builds the Figma Split Rules screen.
 */
export default async function RulesPage() {
  const user = await requireVerifiedUser("/rules");
  const profile = await getOrCreateProfile(user);
  const db = getDb();
  const [rules, wallets, beneficiaries] = await Promise.all([listRules(db, user.id), listWallets(db, user.id), listBeneficiaries(db, user.id)]);
  const names = new Map<string, string>([...wallets.map((w) => [w.id, w.name] as const), ...beneficiaries.map((b) => [b.id, b.name] as const)]);
  const used = new Set(rules.map((r) => r.walletId ?? r.beneficiaryId));
  const summary = summarizeRuleSet(rules.map(toEngineRule));
  const kycApproved = profile.kycStatus === "approved";

  return (
    <>
      <h1 className="text-2xl font-bold text-gray-850">Split rules</h1>
      {!kycApproved ? (
        <p role="status" className="rounded-xl border border-warning/50 bg-warning/5 p-4 text-gray-800">
          You can save draft rules now. Activating them unlocks once your identity is verified.
        </p>
      ) : null}
      <Card title="All salary rules">
        <p className="text-sm text-gray-700">
          Rules run in priority order (1 first; ties go to the rule created first). Percentages are of the original salary. Active percentages:{" "}
          <strong>{formatPercent(Math.min(summary.totalPercentBps, 10_000))}</strong>
          {summary.percentExceedsWhole ? " (over 100%)" : ""}; active fixed amounts: <strong>{formatNaira(summary.totalFixedKobo)}</strong>.
        </p>
        {rules.length === 0 ? (
          <EmptyState title="No rules yet">Create a rule below to send part of your salary to a wallet or beneficiary.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">Your split rules in execution order</caption>
              <thead className="text-gray-700">
                <tr>
                  <th scope="col" className="py-2 pr-3">Priority</th>
                  <th scope="col" className="py-2 pr-3">Rule</th>
                  <th scope="col" className="py-2 pr-3">Destination</th>
                  <th scope="col" className="py-2 pr-3">Allocation</th>
                  <th scope="col" className="py-2 pr-3">Status</th>
                  <th scope="col" className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((r) => {
                  const destination = names.get((r.walletId ?? r.beneficiaryId)!) ?? "Removed destination";
                  const value = r.method === "fixed" ? formatNaira(r.amountKobo ?? 0n) : `${formatPercent(r.percentBps ?? 0)} of salary`;
                  return (
                    <tr key={r.id} className="border-t border-gray-150 align-top">
                      <td className="py-3 pr-3 font-semibold">{r.priority}</td>
                      <td className="py-3 pr-3">{r.name}</td>
                      <td className="py-3 pr-3">
                        {destination} <span className="text-gray-700">({r.destinationType})</span>
                      </td>
                      <td className="py-3 pr-3 tabular-nums">{value}</td>
                      <td className="py-3 pr-3">
                        <StatusPill status={r.status} />
                      </td>
                      <td className="py-3">
                        {r.status === "active" ? (
                          <ActionButton path={`/rules/${r.id}/pause`} busyLabel="Pausing…" variant="secondary">
                            Pause
                          </ActionButton>
                        ) : (
                          <ActionButton
                            path={`/rules/${r.id}/activate`}
                            body={{ confirm: true }}
                            busyLabel="Activating…"
                            confirmText={`Activate "${r.name}": ${value} to ${destination}, priority ${r.priority}. It will run on your next confirmed salary.`}
                          >
                            {r.status === "paused" ? "Resume" : "Review and activate"}
                          </ActionButton>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Card title="Create a split rule">
        <RuleForm
          wallets={wallets.filter((w) => !used.has(w.id)).map((w) => ({ id: w.id, name: w.name }))}
          beneficiaries={beneficiaries.filter((b) => !used.has(b.id)).map((b) => ({ id: b.id, name: b.name }))}
        />
      </Card>
    </>
  );
}
