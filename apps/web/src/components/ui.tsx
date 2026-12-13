import { formatNaira, toKobo } from "@paysplit/core";
import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Interim building blocks on the Figma tokens. Block 3 replaces the page
 * layouts with the Figma frames; these keep every state visible and labelled.
 */
export function Card({ title, id, children, actions }: { title: string; id?: string; children: ReactNode; actions?: ReactNode }) {
  const headingId = id ?? `card-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4 rounded-modal bg-surface p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={headingId} className="text-lg font-bold text-gray-850">
          {title}
        </h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

/** Amount from kobo (bigint or digit string, as the API sends it). */
export function Money({ kobo, sign }: { kobo: bigint | string | number; sign?: "auto" | "always" }) {
  return <span className="tabular-nums">{formatNaira(toKobo(kobo), { sign: sign ?? "auto" })}</span>;
}

const TONES = {
  success: "bg-success/10 text-success-700",
  pending: "bg-primary-50 text-primary-800",
  warning: "bg-warning/10 text-gray-850",
  danger: "bg-danger/10 text-danger-700",
  neutral: "bg-gray-100 text-gray-800",
} as const;

const STATUS_TONE: Record<string, keyof typeof TONES> = {
  approved: "success",
  active: "success",
  successful: "success",
  success: "success",
  received: "success",
  processed: "success",
  pending: "pending",
  in_progress: "pending",
  pending_review: "pending",
  awaiting_payment: "pending",
  retrying: "warning",
  partially_completed: "warning",
  action_required: "warning",
  paused: "neutral",
  draft: "neutral",
  not_started: "neutral",
  skipped: "neutral",
  cancelled: "neutral",
  none: "neutral",
  failed: "danger",
  rejected: "danger",
  reversed: "danger",
  reverification_required: "warning",
  deactivated: "neutral",
};

export const STATUS_LABEL: Record<string, string> = {
  approved: "Approved",
  active: "Active",
  successful: "Successful",
  success: "Successful",
  received: "Received",
  pending: "Pending",
  in_progress: "In progress",
  pending_review: "Pending review",
  awaiting_payment: "Awaiting payment",
  retrying: "Confirming",
  partially_completed: "Partially completed",
  action_required: "Action required",
  paused: "Paused",
  draft: "Draft",
  not_started: "Not started",
  skipped: "Skipped — Insufficient Funds",
  cancelled: "Cancelled",
  none: "Not created",
  failed: "Failed",
  rejected: "Rejected",
  reversed: "Reversed",
  reverification_required: "Re-verification required",
  deactivated: "Deactivated",
};

export function StatusPill({ status, label }: { status: string; label?: string }) {
  return (
    <span className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-semibold ${TONES[STATUS_TONE[status] ?? "neutral"]}`}>
      {label ?? STATUS_LABEL[status] ?? status}
    </span>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-gray-300 px-6 py-8 text-center">
      <p className="font-semibold text-gray-850">{title}</p>
      {children ? <div className="text-sm text-gray-700">{children}</div> : null}
    </div>
  );
}

export function ButtonLink({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "secondary" }) {
  return (
    <Link
      href={href}
      className={`w-fit rounded-full px-5 py-2 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:outline-none ${
        variant === "primary" ? "bg-primary-700 text-white hover:bg-primary-800" : "border border-gray-300 bg-white text-gray-850 hover:bg-gray-50"
      }`}
    >
      {children}
    </Link>
  );
}

export const buttonClass = {
  primary:
    "rounded-full bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70",
  secondary:
    "rounded-full border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-850 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70",
  danger:
    "rounded-full border border-danger/50 bg-white px-5 py-2.5 text-sm font-semibold text-danger-700 hover:bg-danger/5 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none disabled:opacity-70",
};

export const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base text-gray-850 placeholder:text-gray-500 outline-none focus-visible:ring-2 focus-visible:ring-primary-500";

export function formatDate(value: Date | string): string {
  const d = typeof value === "string" ? new Date(value) : value;
  // Lagos time, the same on server and browser.
  return d.toLocaleString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
