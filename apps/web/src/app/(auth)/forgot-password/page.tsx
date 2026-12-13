import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = { title: "Reset your password · PaySplit" };

export default function ForgotPasswordPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-850">Reset your password</h1>
        <p className="text-gray-700">Enter the email you signed up with and we will send you a reset link.</p>
      </header>
      <ForgotPasswordForm />
      <Link href="/sign-in" className="text-center text-sm font-semibold text-primary-700 underline-offset-2 hover:underline">
        Back to sign in
      </Link>
    </div>
  );
}
