"use client";

import { useActionState, useId, useState } from "react";
import { signUp } from "@/app/actions/auth";
import { FormMessage, PasswordField, SubmitButton, TextField } from "@/components/form";
import { PasswordRequirements } from "@/components/password-requirements";
import { idleState } from "@/lib/validation";

/** FR-01 registration form: first name, last name, email, password, confirm password. */
export function SignUpForm() {
  const [state, action] = useActionState(signUp, idleState);
  const [password, setPassword] = useState("");
  const rulesId = useId();
  const errors = state.fieldErrors ?? {};
  const values = state.values ?? {};

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="First name" name="firstName" autoComplete="given-name" required defaultValue={values.firstName} errors={errors.firstName} />
        <TextField label="Last name" name="lastName" autoComplete="family-name" required defaultValue={values.lastName} errors={errors.lastName} />
      </div>
      <TextField label="Email address" name="email" type="email" autoComplete="email" inputMode="email" required defaultValue={values.email} errors={errors.email} />
      <PasswordField
        label="Password"
        name="password"
        autoComplete="new-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        aria-describedby={rulesId}
        errors={errors.password}
      />
      <PasswordRequirements id={rulesId} password={password} />
      <PasswordField label="Confirm password" name="confirmPassword" autoComplete="new-password" required errors={errors.confirmPassword} />
      <SubmitButton pendingLabel="Creating your account…">Create account</SubmitButton>
    </form>
  );
}
