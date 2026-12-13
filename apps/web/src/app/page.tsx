import Link from "next/link";

// Interim landing page. Block 3 builds the Figma landing page.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 py-16">
      <p className="text-sm font-semibold tracking-wide text-primary-700 uppercase">PaySplit</p>
      <h1 className="text-4xl font-bold text-gray-850">We automate salary partitions that ignite financial clarity.</h1>
      <p className="text-lg text-gray-700">
        Your salary lands in a dedicated account, and PaySplit sends it to your savings wallets and the people you support, by the
        rules you set.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/sign-up" className="rounded-full bg-primary-700 px-6 py-3 font-semibold text-white hover:bg-primary-800 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:outline-none">
          Create an account
        </Link>
        <Link href="/sign-in" className="rounded-full border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-850 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none">
          Sign in
        </Link>
      </div>
    </main>
  );
}
