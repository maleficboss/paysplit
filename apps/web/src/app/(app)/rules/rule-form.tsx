"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { EmptyState, buttonClass, inputClass } from "@/components/ui";
import { api } from "@/lib/client-api";

type Option = { id: string; name: string };

export function RuleForm({ wallets, beneficiaries }: { wallets: Option[]; beneficiaries: Option[] }) {
  const router = useRouter();
  const ids = { name: useId(), destination: useId(), value: useId(), priority: useId() };
  const [form, setForm] = useState({ name: "", destinationType: "wallet" as "wallet" | "beneficiary", destinationId: "", method: "fixed" as "fixed" | "percentage", value: "", priority: "1" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const options = form.destinationType === "wallet" ? wallets : beneficiaries;

  if (wallets.length + beneficiaries.length === 0) {
    return <EmptyState title="Every destination already has a rule">Add a wallet or beneficiary on the Destinations page first. Each destination can have one rule.</EmptyState>;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    const r = await api("/rules", { body: { ...form, priority: Number(form.priority) } });
    setBusy(false);
    if (!r.ok) return setError(r.error.message);
    setSuccess(`Draft rule "${form.name}" saved. Review and activate it in the list above.`);
    setForm({ ...form, name: "", destinationId: "", value: "" });
    router.refresh();
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={ids.name} className="text-sm font-medium text-gray-800">Rule name</label>
        <input id={ids.name} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="Mum's upkeep" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={ids.priority} className="text-sm font-medium text-gray-800">Priority (1 runs first)</label>
        <select id={ids.priority} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className={inputClass}>
          {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>
      <fieldset className="flex flex-col gap-2 sm:col-span-2">
        <legend className="mb-1 text-sm font-medium text-gray-800">Destination type</legend>
        <div className="flex gap-3">
          {(["wallet", "beneficiary"] as const).map((t) => (
            <label key={t} className={`flex flex-1 cursor-pointer items-center gap-2 rounded-xl border p-3 ${form.destinationType === t ? "border-primary-700 bg-primary-50" : "border-gray-300"}`}>
              <input type="radio" name="destinationType" checked={form.destinationType === t} onChange={() => setForm({ ...form, destinationType: t, destinationId: "" })} className="accent-primary-700" />
              {t === "wallet" ? "Move to wallet" : "Send to beneficiary"}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <label htmlFor={ids.destination} className="text-sm font-medium text-gray-800">{form.destinationType === "wallet" ? "Wallet" : "Beneficiary"}</label>
        <select id={ids.destination} value={form.destinationId} onChange={(e) => setForm({ ...form, destinationId: e.target.value })} className={inputClass}>
          <option value="">{options.length ? "Choose one" : "None available: add one on Destinations"}</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </select>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium text-gray-800">Allocation method</legend>
        <div className="flex gap-3">
          {(["fixed", "percentage"] as const).map((m) => (
            <label key={m} className="flex items-center gap-2">
              <input type="radio" name="method" checked={form.method === m} onChange={() => setForm({ ...form, method: m })} className="accent-primary-700" />
              {m === "fixed" ? "Fixed amount" : "Percentage"}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={ids.value} className="text-sm font-medium text-gray-800">{form.method === "fixed" ? "Amount (₦)" : "Percentage of salary (%)"}</label>
        <input id={ids.value} inputMode="decimal" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className={inputClass} placeholder={form.method === "fixed" ? "100,000" : "10"} />
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2">
        {error ? <p role="alert" className="text-sm text-danger-700">{error}</p> : null}
        {success ? <p role="status" className="text-sm text-success-700">{success}</p> : null}
        <button type="submit" className={buttonClass.primary} disabled={busy}>
          {busy ? "Saving…" : "Save as draft"}
        </button>
      </div>
    </form>
  );
}
