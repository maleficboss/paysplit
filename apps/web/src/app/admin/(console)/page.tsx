import { adminOverview, listAdminPayins, listUsersForAdmin } from "@paysplit/db";
import type { Metadata } from "next";
import Link from "next/link";
import { Card, EmptyState, Money, StatusPill, formatDate, inputClass, buttonClass } from "@/components/ui";
import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "Admin · PaySplit" };

/** FR-30 overview and user list with pay-in eligibility; FR-32 run history. Interim layout. */
export default async function AdminHome(props: PageProps<"/admin">) {
  await requireAdmin("/admin");
  const params = await props.searchParams;
  const q = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const db = getDb();
  const [overview, users, runs] = await Promise.all([adminOverview(db), listUsersForAdmin(db, q), listAdminPayins(db)]);

  return (
    <>
      <h1 className="text-2xl font-bold text-gray-850">Overview</h1>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Registered users", String(overview.totalUsers)],
          ["Verified", String(overview.verifiedUsers)],
          ["Unverified", String(overview.unverifiedUsers)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-modal bg-surface p-5 shadow-xl">
            <dt className="text-sm text-gray-700">{label}</dt>
            <dd className="text-2xl font-bold">{value}</dd>
          </div>
        ))}
        <div className="rounded-modal bg-surface p-5 shadow-xl">
          <dt className="text-sm text-gray-700">Confirmed salary received</dt>
          <dd className="text-2xl font-bold">
            <Money kobo={overview.totalConfirmedSalaryKobo} />
          </dd>
          {overview.testModeSalaryKobo > 0n ? (
            <dd className="text-xs text-gray-700">
              of which test mode: <Money kobo={overview.testModeSalaryKobo} />
            </dd>
          ) : null}
        </div>
      </dl>

      <Card title="Users">
        <form className="flex gap-2" role="search">
          <label htmlFor="admin-search" className="sr-only">Search users by name or email</label>
          <input id="admin-search" name="q" defaultValue={q} placeholder="Search by name or email" className={inputClass} />
          <button type="submit" className={buttonClass.secondary}>Search</button>
        </form>
        {users.length === 0 ? (
          <EmptyState title="No users found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">Registered users</caption>
              <thead className="text-gray-700">
                <tr>
                  <th scope="col" className="py-2 pr-3">User</th>
                  <th scope="col" className="py-2 pr-3">Verification</th>
                  <th scope="col" className="py-2 pr-3">Salary account</th>
                  <th scope="col" className="py-2">Test pay-in</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-gray-150">
                    <td className="py-3 pr-3">
                      <span className="font-semibold">{`${u.firstName} ${u.lastName}`.trim() || "No name"}</span>
                      <span className="block text-xs text-gray-700">{u.email}</span>
                    </td>
                    <td className="py-3 pr-3"><StatusPill status={u.kycStatus} /></td>
                    <td className="py-3 pr-3"><StatusPill status={u.accountStatus ?? "none"} /></td>
                    <td className="py-3">
                      {u.eligible ? (
                        <Link href={`/admin/users/${u.id}`} className="font-semibold text-primary-700 underline-offset-2 hover:underline">
                          Open and pay in
                        </Link>
                      ) : (
                        <span className="text-gray-700">
                          <Link href={`/admin/users/${u.id}`} className="underline-offset-2 hover:underline">View</Link> · Not eligible: {u.ineligibleReason}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card title="Admin test pay-ins">
        {runs.length === 0 ? (
          <EmptyState title="No test pay-ins yet">Open a verified user to send one.</EmptyState>
        ) : (
          <ul className="flex flex-col gap-2 text-sm">
            {runs.map(({ payin, payment, execution, admin }) => (
              <li key={payin.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-150 py-2">
                <span>
                  {formatDate(payin.createdAt)} · <Money kobo={payin.amountKobo} /> submitted
                  {payment ? <> · <Money kobo={payment.amountKobo} /> confirmed</> : null} · by {admin?.firstName ?? "admin"}
                </span>
                <span className="flex items-center gap-2">
                  <StatusPill status={payin.status} />
                  {execution ? <StatusPill status={execution.status} /> : null}
                  <Link href={`/admin/users/${payin.userId}`} className="font-semibold text-primary-700 underline-offset-2 hover:underline">Open</Link>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
