"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "@/app/actions/auth";
import { FormMessage, PasswordField, SubmitButton, TextField } from "@/components/form";
import { idleState } from "@/lib/validation";

export function SignInForm({ next }: { next: string }) {
  const [state, action] = useActionState(signIn, idleState);
  const errors = state.fieldErrors ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage state={state} />
      <input type="hidden" name="next" value={next} />
      <TextField label="Email address" name="email" type="email" autoComplete="email" inputMode="email" required defaultValue={state.values?.email} errors={errors.email} />
      <PasswordField label="Password" name="password" autoComplete="current-password" required errors={errors.password} />
      <Link href="/forgot-password" className="-mt-1 self-end rounded text-sm text-primary-700 hover:underline focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none">
        Forgot password
      </Link>
      <div className="-mx-6 mt-1 border-t border-gray-100 px-6 pt-5 sm:-mx-8 sm:px-8">
        <SubmitButton pendingLabel="Signing in…">Sign in</SubmitButton>
      </div>
    </form>
  );
}
