"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";

export function CancelPayin({ payinId }: { payinId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    if (busy) return;

    if (!window.confirm("Cancel this pending test pay-in?")) {
      return;
    }

    setBusy(true);
    setError(null);

    const result = await api("/admin/payins/cancel", {
      body: { payinId },
    });

    if (!result.ok) {
      setError(result.error.message);
      setBusy(false);

      if (result.status === 409) router.refresh();
      return;
    }

    router.refresh();
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={cancel}
        disabled={busy}
        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? "Cancelling..." : "Cancel pay-in"}
      </button>

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
