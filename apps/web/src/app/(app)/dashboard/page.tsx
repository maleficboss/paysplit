import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/form";
import { getOrCreateProfile, requireVerifiedUser } from "@/lib/auth";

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
      detail: kycApproved
        ? "Approved."
        : `Status: ${KYC_LABEL[profile.kycStatus] ?? profile.kycStatus}. BVN or NIN plus a selfie check. Coming next.`,
      state: kycApproved ? "done" : profileDone ? "todo" : "locked",
    },
  ];

  return (
    <>
      <section className="rounded-modal bg-primary-850 p-6 text-white sm:p-8">
        <p className="text-sm text-primary-100">Welcome to PaySplit</p>
        <h1 className="text-3xl font-bold">Hello, {profile.firstName || "there"}</h1>
      </section>

      {params.profile === "saved" ? <Notice tone="success">Your profile is saved.</Notice> : null}
      {params.password === "updated" ? <Notice tone="success">Your password was updated.</Notice> : null}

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
