import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/form";
import { safeNextPath } from "@/lib/validation";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in · PaySplit" };

const LINK_ERRORS: Record<string, string> = {
  link_expired: "That link has expired. Sign in, or request a new email.",
  link_invalid: "That link is not valid or was already used. Sign in, or request a new email.",
  link_other_browser:
    "Your email is verified, but the link opened in a different browser from the one you signed up in. Sign in here to continue.",
};

export default async function SignInPage(props: PageProps<"/sign-in">) {
  const params = await props.searchParams;
  const one = (key: string) => (typeof params[key] === "string" ? params[key] : undefined);
  const error = one("error");
  const next = safeNextPath(one("next"));

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-850">Welcome back</h1>
        <p className="text-gray-700">Sign in to manage your salary splits.</p>
      </header>
      {error && LINK_ERRORS[error] ? <Notice tone="error">{LINK_ERRORS[error]}</Notice> : null}
      {one("signed_out") ? <Notice tone="info">You have signed out.</Notice> : null}
      {one("reset") ? <Notice tone="success">Your password was updated. Sign in with your new password.</Notice> : null}
      <SignInForm next={next} />
      <div className="flex flex-col items-center gap-2 text-sm text-gray-700">
        <Link href="/forgot-password" className="font-semibold text-primary-700 underline-offset-2 hover:underline">
          Forgot your password?
        </Link>
        <p>
          New to PaySplit?{" "}
          <Link href="/sign-up" className="font-semibold text-primary-700 underline-offset-2 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
