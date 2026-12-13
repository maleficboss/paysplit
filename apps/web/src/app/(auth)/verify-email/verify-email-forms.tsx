"use client";

import { useActionState } from "react";
import { resendVerification, verifyEmailCode } from "@/app/actions/auth";
import { FormMessage, SubmitButton, TextField } from "@/components/form";
import { idleState } from "@/lib/validation";

export function VerifyCodeForm() {
  const [state, action] = useActionState(verifyEmailCode, idleState);
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage state={state} />
      <TextField
        label="Verification code"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={10}
        errors={state.fieldErrors?.code}
      />
      <SubmitButton pendingLabel="Checking…">Verify email</SubmitButton>
    </form>
  );
}

export function ResendForm() {
  const [state, action] = useActionState(resendVerification, idleState);
  return (
    <form action={action} className="flex flex-col gap-3">
      <FormMessage state={state} />
      <SubmitButton variant="secondary" pendingLabel="Sending…">
        Send another email
      </SubmitButton>
    </form>
  );
}
