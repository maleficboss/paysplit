import { getKycState } from "@paysplit/db";
import type { Metadata } from "next";
import Link from "next/link";
import { PageBody } from "@/components/app-shell";
import { redirect } from "next/navigation";
import { getOrCreateProfile, requireVerifiedUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { KycFlow } from "./kyc-flow";

export const metadata: Metadata = { title: "Verify your identity · PaySplit" };

/**
 * FR-04, FR-05: Nigeria identity verification. Step 2 is BVN or NIN, step 3
 * is the liveness selfie. Resumes where the user stopped. Interim layout;
 * block 3 builds the Figma KYC stepper.
 */
export default async function KycPage() {
  const user = await requireVerifiedUser("/onboarding/kyc");
  const profile = await getOrCreateProfile(user);
  if (!profile.profileCompletedAt) redirect("/onboarding/profile");
  const state = await getKycState(getDb(), user.id);

  return (
    <PageBody>
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-6 rounded-modal bg-surface p-6 shadow-xl sm:p-8">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-primary-700">Complete KYC</p>
        <h1 className="text-2xl font-bold text-gray-850">Verify your identity</h1>
        <p className="text-gray-700">
          We check your BVN or NIN, then take a quick selfie to confirm it is you. Money movement unlocks once both pass.
        </p>
      </header>
      {profile.country !== "NG" ? (
        <p role="status" className="rounded-xl border border-warning/50 bg-warning/5 p-4 text-gray-800">
          Identity verification is available for Nigeria in this version. International verification is not built yet.
        </p>
      ) : (
        <KycFlow initial={JSON.parse(JSON.stringify(state))} />
      )}
      <Link href="/dashboard" className="text-center text-sm font-semibold text-primary-700 underline-offset-2 hover:underline">
        Back to the dashboard
      </Link>
    </div>
    </PageBody>
  );
}
