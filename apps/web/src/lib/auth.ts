import "server-only";
import { profiles } from "@paysplit/db";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Remembers which address is waiting for verification, so it never goes in a URL. */
export const PENDING_EMAIL_COOKIE = "ps_pending_email";

export async function setPendingEmail(email: string) {
  (await cookies()).set(PENDING_EMAIL_COOKIE, email, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60,
  });
}

export async function getPendingEmail(): Promise<string | null> {
  return (await cookies()).get(PENDING_EMAIL_COOKIE)?.value ?? null;
}

export async function clearPendingEmail() {
  (await cookies()).delete(PENDING_EMAIL_COOKIE);
}

/** "ada.obi@gmail.com" → "a•••@gmail.com", for showing an address without exposing it in full. */
export function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  return `${local.slice(0, 1)}•••@${domain}`;
}

/**
 * The signed-in user, verified with the Supabase Auth server. Redirects to
 * sign-in when there is no session, and to email verification when the
 * address is not confirmed yet (FR-01: no profile setup before verification).
 */
export async function requireVerifiedUser(nextPath: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  const user = data.user;
  if (error || !user) redirect(`/sign-in?next=${encodeURIComponent(nextPath)}`);
  if (!user.email_confirmed_at) {
    if (user.email) await setPendingEmail(user.email).catch(() => undefined);
    redirect("/verify-email");
  }
  return user;
}

export type VerifiedUser = Awaited<ReturnType<typeof requireVerifiedUser>>;

/**
 * The user's profile row. It is normally created by the sign-up trigger; if it
 * is missing (for example the user signed up before migrations ran) it is
 * created here from the auth metadata, so onboarding can always resume.
 */
export async function getOrCreateProfile(user: VerifiedUser) {
  const db = getDb();
  const [existing] = await db.select().from(profiles).where(eq(profiles.id, user.id));
  if (existing) return existing;
  const meta = (user.user_metadata ?? {}) as { first_name?: unknown; last_name?: unknown };
  const [created] = await db
    .insert(profiles)
    .values({
      id: user.id,
      email: user.email ?? "",
      firstName: typeof meta.first_name === "string" ? meta.first_name.slice(0, 60) : "",
      lastName: typeof meta.last_name === "string" ? meta.last_name.slice(0, 60) : "",
    })
    .onConflictDoNothing()
    .returning();
  if (created) return created;
  const [row] = await db.select().from(profiles).where(eq(profiles.id, user.id));
  if (!row) throw new Error("Profile could not be loaded.");
  return row;
}
