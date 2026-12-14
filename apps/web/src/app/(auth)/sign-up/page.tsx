import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeader, authLink } from "@/components/auth-ui";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = { title: "Create your account · PaySplit" };

export default function SignUpPage() {
  return (
    <div className="flex flex-col gap-6">
      <AuthHeader title="Create an account">Enter your details to create your Paysplit account.</AuthHeader>
      <SignUpForm />
      <p className="text-center text-sm text-gray-700">
        Already have an account?{" "}
        <Link href="/sign-in" className={authLink}>
          Sign in
        </Link>
      </p>
    </div>
  );
}
