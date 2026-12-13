import { getUserBalances, listBeneficiaries, listWallets } from "@paysplit/db";
import type { Metadata } from "next";
import { Card, EmptyState, Money } from "@/components/ui";
import { requireVerifiedUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { maskAccountNumber } from "@/lib/views";
import { BeneficiaryForm, WalletForm } from "./forms";

export const metadata: Metadata = { title: "Destinations · PaySplit" };

const WALLET_CATEGORIES = ["savings", "emergency", "rent", "bills", "education", "travel", "investment", "other"] as const;
const BENEFICIARY_CATEGORIES = ["family", "personal", "rent", "utilities", "education", "bills", "other"] as const;

/** FR-09, FR-12: wallets and beneficiaries. Interim layout; block 3 builds the Figma Destinations screens. */
export default async function DestinationsPage() {
  const user = await requireVerifiedUser("/destinations");
  const db = getDb();
  const [wallets, beneficiaries, balances] = await Promise.all([listWallets(db, user.id), listBeneficiaries(db, user.id), getUserBalances(db, user.id)]);
  const balanceOf = new Map(balances.wallets.map((w) => [w.walletId, w.balanceKobo]));

  return (
    <>
      <h1 className="text-2xl font-bold text-gray-850">Destinations</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Wallets">
          {wallets.length === 0 ? (
            <EmptyState title="No wallet to display yet">Create a wallet to start saving from your salary.</EmptyState>
          ) : (
            <ul className="flex flex-col gap-3">
              {wallets.map((w) => (
                <li key={w.id} className="flex items-center justify-between rounded-xl border border-gray-150 p-4">
                  <div>
                    <p className="font-semibold text-gray-850">{w.name}</p>
                    <p className="text-sm text-gray-700 capitalize">{w.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-850">
                      <Money kobo={balanceOf.get(w.id) ?? 0n} />
                    </p>
                    {w.targetKobo ? (
                      <p className="text-sm text-gray-700">
                        Target <Money kobo={w.targetKobo} />
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <WalletForm categories={[...WALLET_CATEGORIES]} />
        </Card>
        <Card title="Beneficiaries">
          {beneficiaries.length === 0 ? (
            <EmptyState title="No beneficiary yet">Add a person or account you send money to every month.</EmptyState>
          ) : (
            <ul className="flex flex-col gap-3">
              {beneficiaries.map((b) => (
                <li key={b.id} className="flex items-center justify-between rounded-xl border border-gray-150 p-4">
                  <div>
                    <p className="font-semibold text-gray-850">{b.name}</p>
                    <p className="text-sm text-gray-700">
                      {b.accountName} · {b.bankName} {maskAccountNumber(b.accountNumber)}
                    </p>
                  </div>
                  <span className="text-sm text-gray-700 capitalize">{b.category}</span>
                </li>
              ))}
            </ul>
          )}
          <BeneficiaryForm categories={[...BENEFICIARY_CATEGORIES]} />
        </Card>
      </div>
    </>
  );
}
