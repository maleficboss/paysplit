import type { Metadata } from "next";
import Link from "next/link";
import { PageBody } from "@/components/app-shell";
import { getOrCreateProfile, requireVerifiedUser } from "@/lib/auth";
import { countryOptions } from "@/lib/phone";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Set up your profile · PaySplit" };

/** FR-03: country and phone number. Prefilled, so onboarding resumes where it stopped (FR-02). */
export default async function ProfileSetupPage() {
  const user = await requireVerifiedUser("/onboarding/profile");
  const profile = await getOrCreateProfile(user);
  const countries = countryOptions();
  const saved = profile.phoneE164 && profile.country ? { country: profile.country, phone: profile.phoneE164 } : null;

  return (
    <PageBody>
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-6 rounded-modal bg-surface p-6 shadow-xl sm:p-8">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-primary-700">Step 1 of 3 · Profile basics</p>
        <h1 className="text-2xl font-bold text-gray-850">Tell us where you are</h1>
        <p className="text-gray-700">
          Your country decides how we verify your identity. We use your phone number for security alerts.
        </p>
      </header>
      <ProfileForm countries={countries} saved={saved} />
      <Link href="/dashboard" className="text-center text-sm font-semibold text-primary-700 underline-offset-2 hover:underline">
        Skip for now and go to the dashboard
      </Link>
    </div>
    </PageBody>
  );
}
