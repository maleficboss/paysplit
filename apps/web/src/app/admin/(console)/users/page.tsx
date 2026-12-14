import { adminOverview, listUsersForAdmin } from "@paysplit/db";
import type { Metadata } from "next";
import Link from "next/link";
import { SearchIcon } from "@/components/icons";
import { PageHeader, Panel, StatTile } from "@/components/ui";
import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { EmployeesTable } from "../admin-tables";
import { toUserRow } from "../rows";

export const metadata: Metadata = { title: "Manage Users · PaySplit Admin" };

const FILTERS = [
  { id: "all", label: "All" },
  { id: "verified", label: "Verified" },
  { id: "unverified", label: "Unverified" },
] as const;

/**
 * FR-30 user list as the Figma "Manage Users" frame: totals, then every user
 * with verification, salary account, salary received and pay-in eligibility.
 * Only verified users with an active salary account get Pay salary (FR-32).
 */
export default async function ManageUsersPage(props: PageProps<"/admin/users">) {
  await requireAdmin("/admin/users");
  const params = await props.searchParams;
  const q = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const kyc = params.kyc === "verified" || params.kyc === "unverified" ? params.kyc : undefined;
  const db = getDb();
  const [overview, users] = await Promise.all([adminOverview(db), listUsersForAdmin(db, q, kyc)]);
  const rate = overview.totalUsers === 0 ? 0 : Math.round((overview.verifiedUsers / overview.totalUsers) * 100);
  const filterHref = (id: string) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (id !== "all") sp.set("kyc", id);
    const s = sp.toString();
    return s ? `/admin/users?${s}` : "/admin/users";
  };
  const active = kyc ?? "all";

  return (
    <>
      <PageHeader title="Users" crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Manage Users" }]} />

      <section aria-label="Totals" className="grid gap-4 md:grid-cols-3">
        <StatTile label="Total Users" value={overview.totalUsers}>
          <span>Enrolled employees</span>
        </StatTile>
        <StatTile label="Verified Users" value={overview.verifiedUsers} href={filterHref("verified")}>
          <span>{rate}% verification rate</span>
        </StatTile>
        <StatTile label="Pending Verification" value={overview.pendingReviewUsers} href={filterHref("unverified")}>
          <span>Pending compliance ID review</span>
        </StatTile>
      </section>

      <div className="rounded-3xl border border-gray-100 bg-white p-2 sm:p-3">
        <Panel
          title="All Employee"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <form role="search" action="/admin/users" className="relative">
                {kyc ? <input type="hidden" name="kyc" value={kyc} /> : null}
                <label htmlFor="admin-search" className="sr-only">
                  Search users by name or email
                </label>
                <SearchIcon size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-700" />
                <input
                  id="admin-search"
                  name="q"
                  type="search"
                  defaultValue={q}
                  placeholder="Search"
                  className="h-10 w-48 rounded-xl border border-gray-150 bg-white pr-3 pl-9 text-sm text-gray-850 placeholder:text-gray-600 focus-visible:border-primary-500 focus-visible:ring-2 focus-visible:ring-primary-500/40 focus-visible:outline-none"
                />
              </form>
              <nav aria-label="Filter by verification" className="flex rounded-xl border border-gray-150 bg-gray-50 p-1">
                {FILTERS.map((f) => (
                  <Link
                    key={f.id}
                    href={filterHref(f.id)}
                    aria-current={active === f.id ? "page" : undefined}
                    className={`rounded-lg px-2.5 py-1 text-sm whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none ${
                      active === f.id ? "bg-white text-gray-850 shadow-xs" : "text-gray-800 hover:text-gray-850"
                    }`}
                  >
                    {f.label}
                  </Link>
                ))}
              </nav>
            </div>
          }
        >
          <EmployeesTable
            key={`${q}|${active}`}
            rows={users.map(toUserRow)}
            empty={q ? `No users match "${q}"` : kyc === "verified" ? "No verified users yet" : kyc === "unverified" ? "Every user is verified" : "No users yet"}
          />
        </Panel>
      </div>
    </>
  );
}
