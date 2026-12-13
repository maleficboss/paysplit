"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { buttonClass, inputClass } from "@/components/ui";
import { api } from "@/lib/client-api";

/** FR-32: the admin enters a salary amount; the server records it and returns where to pay it from. */
export function PayinForm({ userId }: { userId: string }) {
  const router = useRouter();
  const id = useId();
  const [amount, setAmount] = useState("600,000");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await api("/admin/payins", { body: { userId, amount } });
    setBusy(false);
    if (!r.ok) return setError(r.error.message);
    router.refresh();
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-sm font-medium text-gray-800">Salary amount (₦)</label>
        <input id={id} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} aria-describedby={`${id}-hint`} className={inputClass} />
        <p id={`${id}-hint`} className="text-sm text-gray-700">You will pay this from Paystack&apos;s demo bank. The split runs when Paystack confirms the payment.</p>
      </div>
      {error ? <p role="alert" className="text-sm text-danger-700">{error}</p> : null}
      <button type="submit" className={`${buttonClass.primary} w-fit`} disabled={busy}>
        {busy ? "Preparing…" : "Start test pay-in"}
      </button>
    </form>
  );
}
