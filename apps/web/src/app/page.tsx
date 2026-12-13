import { formatNaira, parseNaira } from "@paysplit/core";

// Day-0 placeholder. The Figma landing page replaces this on day 3.
export default function Home() {
  const example = parseNaira("600,000");

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 py-16">
      <p className="text-sm font-semibold tracking-wide text-primary-700 uppercase">PaySplit</p>
      <h1 className="text-4xl font-bold text-gray-850">
        We automate salary partitions that ignite financial clarity.
      </h1>
      <p className="text-gray-700">
        The scaffold is live. The money core is wired in: a salary of{" "}
        <span className="font-semibold text-gray-850">{formatNaira(example)}</span> is{" "}
        {example.toString()} kobo.
      </p>
    </main>
  );
}
