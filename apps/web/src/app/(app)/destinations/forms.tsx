"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState, type ReactNode } from "react";
import { buttonClass, inputClass } from "@/components/ui";
import { api } from "@/lib/client-api";

function Field({ label, children, hint }: { label: string; children: (id: string) => ReactNode; hint?: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-gray-800">
        {label}
      </label>
      {children(id)}
      {hint ? <p className="text-sm text-gray-700">{hint}</p> : null}
    </div>
  );
}

function Result({ error, success }: { error: string | null; success: string | null }) {
  if (error) return <p role="alert" className="text-sm text-danger-700">{error}</p>;
  if (success) return <p role="status" className="text-sm text-success-700">{success}</p>;
  return null;
}

export function WalletForm({ categories }: { categories: string[] }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", category: categories[0] ?? "savings", target: "", description: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    const result = await api("/wallets", { body: form });
    setBusy(false);
    if (!result.ok) return setError(result.error.message);
    setSuccess(`Wallet "${form.name}" created.`);
    setForm({ ...form, name: "", target: "", description: "" });
    router.refresh();
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3 border-t border-gray-150 pt-4">
      <h3 className="font-semibold text-gray-850">Create wallet</h3>
      <Field label="Wallet name">{(id) => <input id={id} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />}</Field>
      <Field label="Category">
        {(id) => (
          <select id={id} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={`${inputClass} capitalize`}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Target amount (₦), optional" hint="Informational only. It never locks money.">
        {(id) => <input id={id} inputMode="decimal" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} placeholder="500,000" className={inputClass} />}
      </Field>
      <Result error={error} success={success} />
      <button type="submit" className={buttonClass.primary} disabled={busy}>
        {busy ? "Saving…" : "Save wallet"}
      </button>
    </form>
  );
}

interface Bank {
  name: string;
  code: string;
}

export function BeneficiaryForm({ categories }: { categories: string[] }) {
  const router = useRouter();
  const [banks, setBanks] = useState<Bank[] | null>(null);
  const [banksError, setBanksError] = useState<string | null>(null);
  const [form, setForm] = useState({ bankCode: "", accountNumber: "", category: categories[0] ?? "family", nickname: "", narration: "" });
  const [resolved, setResolved] = useState<string | null>(null);
  const [busy, setBusy] = useState<"resolve" | "save" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    api<Bank[]>("/banks").then((r) => (r.ok ? setBanks(r.data) : setBanksError(r.error.message)));
  }, []);

  async function resolve() {
    setResolved(null);
    setError(null);
    if (!form.bankCode || !/^\d{10}$/.test(form.accountNumber)) return setError("Choose a bank and enter the 10-digit account number.");
    setBusy("resolve");
    const r = await api<{ accountName: string }>(`/banks/resolve?bankCode=${encodeURIComponent(form.bankCode)}&accountNumber=${form.accountNumber}`);
    setBusy(null);
    if (!r.ok) return setError(r.error.message);
    setResolved(r.data.accountName);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy("save");
    setError(null);
    setSuccess(null);
    const r = await api("/beneficiaries", { body: form });
    setBusy(null);
    if (!r.ok) return setError(r.error.message);
    setSuccess("Beneficiary saved.");
    setForm({ ...form, accountNumber: "", nickname: "", narration: "" });
    setResolved(null);
    router.refresh();
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3 border-t border-gray-150 pt-4">
      <h3 className="font-semibold text-gray-850">Add beneficiary</h3>
      <Field label="Bank" hint={banksError ?? (banks ? undefined : "Loading banks…")}>
        {(id) => (
          <select id={id} value={form.bankCode} disabled={!banks} onChange={(e) => { setForm({ ...form, bankCode: e.target.value }); setResolved(null); }} className={inputClass}>
            <option value="">Choose a bank</option>
            {banks?.map((b) => (
              <option key={`${b.code}-${b.name}`} value={b.code}>
                {b.name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Account number" hint="10 digits. In Paystack test mode, Zenith Bank 1000000001 works.">
        {(id) => (
          <input id={id} inputMode="numeric" maxLength={10} value={form.accountNumber} onChange={(e) => { setForm({ ...form, accountNumber: e.target.value.replace(/\D/g, "") }); setResolved(null); }} onBlur={() => form.accountNumber.length === 10 && form.bankCode && resolve()} className={inputClass} />
        )}
      </Field>
      {resolved ? (
        <p role="status" className="text-sm font-semibold text-success-700">
          ✓ {resolved}
        </p>
      ) : (
        <button type="button" onClick={resolve} className={`${buttonClass.secondary} w-fit`} disabled={busy !== null}>
          {busy === "resolve" ? "Checking account…" : "Check account name"}
        </button>
      )}
      <Field label="Category">
        {(id) => (
          <select id={id} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={`${inputClass} capitalize`}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Nickname, optional">{(id) => <input id={id} value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value })} placeholder="Mum" className={inputClass} />}</Field>
      <Field label="Narration, optional">{(id) => <input id={id} maxLength={100} value={form.narration} onChange={(e) => setForm({ ...form, narration: e.target.value })} className={inputClass} />}</Field>
      <Result error={error} success={success} />
      <button type="submit" className={buttonClass.primary} disabled={busy !== null || !resolved}>
        {busy === "save" ? "Saving…" : "Save beneficiary"}
      </button>
    </form>
  );
}
