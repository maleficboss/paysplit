import Link from "next/link";
import type { ReactNode } from "react";
import { adminSignOut } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/admin";

/** Admin frame, separate from the customer app (FR-29). Layouts can be skipped on client navigation, so every admin page also calls requireAdmin. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin("/admin");
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-gray-150 bg-primary-850 text-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/admin" className="text-xl font-bold focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none">
            PaySplit Admin
          </Link>
          <form action={adminSignOut}>
            <button type="submit" className="rounded-full border border-white/60 px-4 py-2 text-sm font-semibold hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
