import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/form";
import { getPendingEmail, maskEmail } from "@/lib/auth";
import { ResendForm, VerifyCodeForm } from "./verify-email-forms";

export const metadata: Metadata = { title: "Verify your email · PaySplit" };

export default async function VerifyEmailPage(props: PageProps<"/verify-email">) {
  const params = await props.searchParams;
  const email = await getPendingEmail();

  if (!email) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-850">Verify your email</h1>
        <p className="text-gray-700">
          We could not tell which address to verify. Sign in with your email and password, and we will send a new link if you need one.
        </p>
        <Link href="/sign-in" className="w-fit rounded-full bg-primary-700 px-6 py-3 font-semibold text-white hover:bg-primary-800">
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-gray-850">Check your email</h1>
        <p className="text-gray-700">
          We sent a verification link to <strong className="text-gray-850">{maskEmail(email)}</strong>. Open it in this browser to
          continue. If the email shows a code instead, enter it below.
        </p>
      </header>
      {params.reason === "unverified" ? <Notice tone="info">Verify your email address to finish signing in.</Notice> : null}
      <VerifyCodeForm />
      <div className="flex flex-col gap-2 border-t border-gray-150 pt-4">
        <p className="text-sm text-gray-700">No email after a few minutes? Check your spam folder, or send another.</p>
        <ResendForm />
      </div>
    </div>
  );
}
