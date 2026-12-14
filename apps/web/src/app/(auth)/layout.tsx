import Link from "next/link";
import type { ReactNode } from "react";
import { CloseIcon } from "@/components/icons";
import { LandingBackdrop, LandingNav } from "@/components/landing";

/**
 * Sign-up, sign-in, verification and password pages as the Figma
 * Authentication frames: a white modal over the dark landing page.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <LandingBackdrop>
      <LandingNav />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pt-4 pb-16">
        <div className="relative w-full max-w-[480px] rounded-modal bg-surface p-6 text-gray-850 shadow-xl sm:p-8">
          <Link
            href="/"
            aria-label="Close and go to the home page"
            className="absolute top-5 right-5 rounded-lg p-1 text-gray-800 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none"
          >
            <CloseIcon />
          </Link>
          {children}
        </div>
      </main>
    </LandingBackdrop>
  );
}
