"use client";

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
      <SubmitButton pendingLabel="Signing in…">Sign in</SubmitButton>
    </form>
  );
}
