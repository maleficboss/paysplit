import type { Metadata } from "next";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = { title: "Choose a new password · PaySplit" };

/** Reached from the reset email via /auth/confirm, which signs the user in for this step. */
export default async function ResetPasswordPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-850">This reset link has expired</h1>
        <p className="text-gray-700">Reset links work once, for one hour, in the browser that asked for them. Request a new one.</p>
        <Link href="/forgot-password" className="w-fit rounded-full bg-primary-700 px-6 py-3 font-semibold text-white hover:bg-primary-800">
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-850">Choose a new password</h1>
        <p className="text-gray-700">You will stay signed in on this device after you save it.</p>
      </header>
      <ResetPasswordForm />
    </div>
  );
}
