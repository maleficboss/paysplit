import { getUserBalances, listExecutions, salaryAccounts } from "@paysplit/db";
import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton } from "@/components/action-button";
import { CopyButton } from "@/components/copy-button";
import { Notice } from "@/components/form";
import { ButtonLink, Card, EmptyState, Money, StatusPill, formatDate } from "@/components/ui";
import { getOrCreateProfile, requireVerifiedUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "Dashboard · PaySplit" };

type StepState = "done" | "todo" | "locked";

const KYC_LABEL: Record<string, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  pending_review: "Pending review",
  action_required: "Action required",
  approved: "Approved",
  rejected: "Rejected",
  reverification_required: "Re-verification required",
};

/**
 * FR-02: the dashboard is open as soon as the email is verified. It shows
 * which onboarding steps are left and which actions stay locked until KYC is
 * approved. Interim layout; block 3 builds the Figma dashboard.
 */
export default async function DashboardPage(props: PageProps<"/dashboard">) {
  const params = await props.searchParams;
  const user = await requireVerifiedUser("/dashboard");
  const profile = await getOrCreateProfile(user);
  const profileDone = Boolean(profile.profileCompletedAt);
  const kycApproved = profile.kycStatus === "approved";
  const db = getDb();
  const [[account], balances, runs] = await Promise.all([
    db.select().from(salaryAccounts).where(eq(salaryAccounts.userId, user.id)),
    getUserBalances(db, user.id),
    listExecutions(db, user.id, 5),
  ]);

  const steps: { title: string; detail: string; state: StepState; href?: string; cta?: string }[] = [
    { title: "Verify your email", detail: "Done.", state: "done" },
    {
      title: "Set up your profile",
      detail: profileDone ? "Country and phone number saved." : "Add your country and phone number.",
      state: profileDone ? "done" : "todo",
      href: "/onboarding/profile",
      cta: profileDone ? "Edit profile" : "Continue setup",
    },
    {
      title: "Verify your identity",
      detail: kycApproved ? "Approved." : `Status: ${KYC_LABEL[profile.kycStatus] ?? profile.kycStatus}. BVN or NIN plus a selfie check.`,
      state: kycApproved ? "done" : profileDone ? "todo" : "locked",
      ...(profileDone && !kycApproved ? { href: "/onboarding/kyc", cta: profile.kycStatus === "not_started" ? "Verify identity" : "Continue verification" } : {}),
    },
  ];
  const allDone = steps.every((s) => s.state === "done");

  return (
    <>
      <section className="rounded-modal bg-primary-850 p-6 text-white sm:p-8">
        <p className="text-sm text-primary-100">Welcome to PaySplit</p>
        <h1 className="text-3xl font-bold">Hello, {profile.firstName || "there"}</h1>
      </section>

      {params.profile === "saved" ? <Notice tone="success">Your profile is saved.</Notice> : null}
      {params.password === "updated" ? <Notice tone="success">Your password was updated.</Notice> : null}

      {kycApproved ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Salary account">
            {account?.status === "active" ? (
              <>
                <dl className="grid gap-2 text-sm">
                  <div><dt className="text-gray-700">Account number</dt><dd className="text-2xl font-bold tracking-wider text-gray-850">{account.accountNumber}</dd></div>
                  <div><dt className="text-gray-700">Account name</dt><dd className="font-semibold">{account.accountName}</dd></div>
                  <div><dt className="text-gray-700">Bank</dt><dd className="font-semibold">{account.bankName}</dd></div>
                </dl>
                <CopyButton text={`${account.accountName}\n${account.accountNumber}\n${account.bankName}`} label="Copy account details" />
                <p className="text-sm text-gray-700">Give these details to your employer. Your split runs when a salary payment is confirmed here.</p>
              </>
            ) : (
              <>
                <p className="flex items-center gap-2 text-gray-800">
                  Status: <StatusPill status={account?.status ?? "none"} />
                </p>
                {account?.failureReason ? <p role="alert" className="text-sm text-danger-700">{account.failureReason}</p> : null}
                <ActionButton path="/salary-account" busyLabel="Creating account…">
                  {account ? "Retry creating my salary account" : "Create my salary account"}
                </ActionButton>
              </>
            )}
          </Card>
          <Card title="Balances" actions={<ButtonLink href="/splits">Run Now</ButtonLink>}>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-gray-700">Salary account (free to split)</dt><dd className="text-xl font-bold"><Money kobo={balances.salaryKobo} /></dd></div>
              <div><dt className="text-gray-700">Total in wallets</dt><dd className="text-xl font-bold"><Money kobo={balances.totalWalletsKobo} /></dd></div>
              <div><dt className="text-gray-700">Transfers awaiting confirmation</dt><dd className="font-semibold"><Money kobo={balances.inTransitKobo} /></dd></div>
            </dl>
            <p className="text-xs text-gray-700">Every balance is summed from the double-entry ledger.</p>
          </Card>
        </div>
      ) : null}

      <Card title="Recent splits" actions={<ButtonLink href="/splits" variant="secondary">All splits</ButtonLink>}>
        {runs.length === 0 ? (
          <EmptyState title="No activity yet">Your first split runs when your salary arrives.</EmptyState>
        ) : (
          <ul className="flex flex-col gap-2 text-sm">
            {runs.map(({ execution: e, payment: p }) => (
              <li key={e.id}>
                <Link href={`/splits/${e.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-150 p-3 hover:bg-offwhite-50">
                  <span>{formatDate(e.startedAt)} · salary <Money kobo={p.amountKobo} /> · allocated <Money kobo={e.totalAllocatedKobo} /></span>
                  <StatusPill status={e.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {!allDone ? (
      <section aria-labelledby="onboarding-heading" className="flex flex-col gap-4 rounded-modal bg-surface p-6 shadow-xl sm:p-8">
        <h2 id="onboarding-heading" className="text-xl font-bold text-gray-850">
          Complete onboarding
        </h2>
        <ol className="flex flex-col gap-3">
          {steps.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-3 rounded-xl border border-gray-150 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    step.state === "done" ? "bg-success-700 text-white" : step.state === "todo" ? "bg-primary-700 text-white" : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {step.state === "done" ? "✓" : index + 1}
                </span>
                <div>
                  <p className="font-semibold text-gray-850">
                    {step.title}
                    <span className="sr-only">: {step.state === "done" ? "complete" : step.state === "todo" ? "to do" : "locked"}</span>
                  </p>
                  <p className="text-sm text-gray-700">{step.detail}</p>
                </div>
              </div>
              {step.href && step.cta ? (
                <Link
                  href={step.href}
                  className="w-fit rounded-full bg-primary-700 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-800 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  {step.cta}
                </Link>
              ) : null}
            </li>
          ))}
        </ol>
      </section>
      ) : null}

      {!kycApproved ? (
        <section aria-labelledby="locked-heading" className="flex flex-col gap-2 rounded-modal border border-warning/50 bg-warning/5 p-6">
          <h2 id="locked-heading" className="font-bold text-gray-850">
            Money movement is locked until your identity is approved
          </h2>
          <p className="text-gray-700">
            You can already explore the dashboard and set up wallets, beneficiaries and draft split rules. Activating rules, running
            splits and sending transfers unlock once your identity verification is approved.
          </p>
        </section>
      ) : null}
    </>
  );
}
