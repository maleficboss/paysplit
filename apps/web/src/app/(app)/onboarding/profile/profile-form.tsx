"use client";

import { useActionState, useId, useState } from "react";
import { saveProfile } from "@/app/actions/profile";
import { FieldErrors, FormMessage, SubmitButton, TextField } from "@/components/form";
import type { CountryOption } from "@/lib/phone";
import { idleState } from "@/lib/validation";

export function ProfileForm({ countries, saved }: { countries: CountryOption[]; saved: { country: string; phone: string } | null }) {
  const [state, action] = useActionState(saveProfile, idleState);
  const [country, setCountry] = useState(state.values?.country ?? saved?.country ?? "NG");
  const selectId = useId();
  const countryErrorId = `${selectId}-error`;
  const selected = countries.find((c) => c.code === country);
  const countryErrors = state.fieldErrors?.country;

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage state={state} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={selectId} className="text-sm font-medium text-gray-800">
          Country
        </label>
        <select
          id={selectId}
          name="country"
          required
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          aria-invalid={countryErrors?.length ? true : undefined}
          aria-describedby={countryErrors?.length ? countryErrorId : undefined}
          className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base text-gray-850 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none"
        >
          {countries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name} (+{c.callingCode})
            </option>
          ))}
        </select>
        <FieldErrors id={countryErrorId} errors={countryErrors} />
      </div>
      <TextField
        label="Phone number"
        name="phone"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        required
        defaultValue={state.values?.phone ?? saved?.phone}
        placeholder={selected?.example || undefined}
        hint={selected ? `Use the local format, like ${selected.example || "your usual number"}, or start with +${selected.callingCode}.` : undefined}
        errors={state.fieldErrors?.phone}
      />
      <SubmitButton pendingLabel="Saving…">Save and continue</SubmitButton>
    </form>
  );
}
