import Link from "next/link";
import { ArrowRight, LogoMark } from "@/components/icons";
import { LandingBackdrop, LandingNav } from "@/components/landing";

/** Decorative miniature of the dashboard, standing in for the laptop render in the Figma hero. */
function DashboardMock() {
  return (
    <div aria-hidden="true" className="relative w-full max-w-[44rem] [perspective:1600px]">
      <div className="origin-left rotate-y-[-14deg] rotate-z-[-4deg] overflow-hidden rounded-2xl border-[10px] border-gray-850 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2 text-[0.6rem] text-gray-800">
          <span className="flex items-center gap-1 font-medium">
            <LogoMark size={14} /> Paysplit
          </span>
          <span className="flex gap-3">
            <span className="border-b-2 border-primary-500 font-semibold">Dashboard</span>
            <span>Transactions</span>
            <span>Destination</span>
            <span>Split Rules</span>
          </span>
          <span className="rounded-md border border-gray-150 px-1.5">Paul</span>
        </div>
        <div className="hero-wash flex items-end justify-between px-4 pt-10 pb-3 text-white">
          <div>
            <p className="text-base">Good Afternoon, Paul!</p>
            <p className="text-[0.55rem] text-white/70">Saturday, December 25th</p>
          </div>
          <span className="rounded-md bg-primary-700 px-2 py-1 text-[0.55rem]">+ Create Wallet</span>
        </div>
        <div className="grid grid-cols-4 gap-2 p-3 text-gray-850">
          <div>
            <p className="text-[0.5rem] text-gray-700">Salary Account Balance</p>
            <p className="text-sm font-bold">₦850,000</p>
          </div>
          {[
            ["Split Allocation", "₦612,500"],
            ["Total in Wallets", "₦1,610,000"],
            ["Next Split Run", "Nov 25"],
          ].map(([k, v]) => (
            <div key={k} className="stat-wash rounded-lg p-2">
              <p className="text-[0.5rem] text-gray-700">{k}</p>
              <p className="text-xs font-semibold">{v}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-[2fr_1fr] gap-2 px-3 pb-4">
          <div className="flex h-24 items-center gap-1.5 rounded-lg border border-gray-100 p-2">
            {[40, 25, 55, 35, 60, 45, 58, 30].map((h, i) => (
              <span key={i} className="flex-1 rounded-sm bg-linear-to-b from-primary-300 to-primary-50" style={{ height: `${h}%` }} />
            ))}
          </div>
          <div className="flex items-center justify-center rounded-lg border border-gray-100">
            <span className="size-16 rounded-full border-[6px] border-primary-500 border-r-gray-850 border-b-gray-150" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** The Figma landing hero (Authentication section, first frame). */
export default function Home() {
  return (
    <LandingBackdrop>
      <LandingNav />
      <main id="main" className="mx-auto grid w-full max-w-[90rem] flex-1 items-center gap-12 px-5 pb-16 sm:px-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="flex flex-col gap-6">
          <h1 className="text-5xl leading-[0.95] font-normal tracking-tight sm:text-6xl xl:text-7xl">We automate salary partitions that ignite financial clarity.</h1>
          <p className="max-w-lg text-lg text-white/80">
            Your salary lands in a dedicated account, and Paysplit sends it to your savings wallets and the people you support, by the rules you set.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/sign-up"
              className="flex h-14 items-center gap-2 rounded-xl bg-primary-700 px-6 text-white hover:bg-primary-600 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              Create an account <ArrowRight size={18} />
            </Link>
            <Link
              href="/sign-in"
              className="flex h-14 items-center gap-2 rounded-xl border border-white/30 bg-black/40 px-6 text-white hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              Sign in
            </Link>
          </div>
        </div>
        <DashboardMock />
      </main>
    </LandingBackdrop>
  );
}
