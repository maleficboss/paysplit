import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Shared frame for the sign-up, sign-in, verification and password pages.
 * Interim layout using the Figma tokens (modal card, 20 px radius, shadow xl);
 * block 3 matches it to the Figma Authentication frames.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center px-4 py-10 sm:py-16">
      <Link href="/" className="mb-8 text-2xl font-bold text-primary-700 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none">
        PaySplit
      </Link>
      <main className="w-full max-w-[480px] rounded-modal bg-surface p-6 shadow-xl sm:p-8">{children}</main>
    </div>
  );
}
