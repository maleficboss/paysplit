import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, LogoMark } from "@/components/icons";

const focus = "focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none";

/** The dark Figma landing header: logo, Login and Get Started. */
export function LandingNav() {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-[90rem] items-center justify-between px-5 py-5 sm:px-14">
      <Link href="/" className={`flex items-center gap-2 rounded text-lg font-medium text-white ${focus}`}>
        <LogoMark /> Paysplit
      </Link>
      <nav aria-label="Account" className="flex items-center gap-4 sm:gap-8">
        <Link href="/sign-in" className={`flex items-center gap-2 rounded text-white hover:underline ${focus}`}>
          Login <ArrowRight size={18} />
        </Link>
        <Link href="/sign-up" className={`flex h-12 items-center gap-2 rounded-xl bg-primary-700 px-5 text-white hover:bg-primary-600 ${focus}`}>
          Get Started <ArrowRight size={18} />
        </Link>
      </nav>
    </header>
  );
}

/** Dark landing backdrop shared by the landing page and the auth modals. */
export function LandingBackdrop({ children }: { children: ReactNode }) {
  return <div className="hero-wash relative flex min-h-dvh flex-1 flex-col overflow-hidden text-white">{children}</div>;
}
