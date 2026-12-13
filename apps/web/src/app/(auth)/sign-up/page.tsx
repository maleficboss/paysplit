import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = { title: "Create your account · PaySplit" };

export default function SignUpPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-850">Create your PaySplit account</h1>
        <p className="text-gray-700">Split your salary into savings and payments, automatically.</p>
      </header>
      <SignUpForm />
      <p className="text-center text-sm text-gray-700">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-primary-700 underline-offset-2 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
