import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/app/actions/auth";

/** Signed-in frame. Interim header; block 3 replaces it with the Figma top nav. */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-gray-150 bg-surface">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/dashboard" className="text-xl font-bold text-primary-700 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none">
            PaySplit
          </Link>
          <nav aria-label="Main" className="hidden gap-1 text-sm font-semibold sm:flex">
            {[
              ["/dashboard", "Dashboard"],
              ["/destinations", "Destinations"],
              ["/rules", "Split rules"],
              ["/splits", "Splits"],
            ].map(([href, label]) => (
              <Link key={href} href={href!} className="rounded-full px-3 py-2 text-gray-800 hover:bg-primary-50 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none">
                {label}
              </Link>
            ))}
          </nav>
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-850 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
