import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/form";
import { AdminSignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Admin sign in · PaySplit" };

/** FR-29: separate admin sign-in. Interim layout; block 3 matches the Figma Admin Login frame. */
export default async function AdminSignInPage(props: PageProps<"/admin/sign-in">) {
  const params = await props.searchParams;
  return (
    <div className="flex flex-1 flex-col items-center px-4 py-10 sm:py-16">
      <p className="mb-8 text-2xl font-bold text-primary-700">PaySplit Admin</p>
      <main className="flex w-full max-w-[480px] flex-col gap-6 rounded-modal bg-surface p-6 shadow-xl sm:p-8">
        <header>
          <h1 className="text-2xl font-bold text-gray-850">Admin sign in</h1>
          <p className="text-gray-700">For PaySplit administrators only.</p>
        </header>
        {params.error === "not_admin" ? <Notice tone="error">This account does not have admin access.</Notice> : null}
        {params.signed_out ? <Notice tone="info">You have signed out.</Notice> : null}
        <AdminSignInForm />
        <Link href="/forgot-password" className="text-center text-sm font-semibold text-primary-700 underline-offset-2 hover:underline">
          Forgot your password?
        </Link>
      </main>
    </div>
  );
}
