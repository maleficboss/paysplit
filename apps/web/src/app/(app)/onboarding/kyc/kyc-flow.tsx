"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { StatusPill, buttonClass, inputClass } from "@/components/ui";
import { api } from "@/lib/client-api";

interface KycState {
  status: string;
  idType: "bvn" | "nin" | null;
  idMasked: string | null;
  identityStatus: "not_started" | "passed" | "failed";
  livenessStatus: "not_started" | "passed" | "failed";
  livenessAttemptsLeft: number;
  message: string | null;
}

export function KycFlow({ initial }: { initial: KycState }) {
  const [state, setState] = useState(initial);
  const [account, setAccount] = useState<{ status: string; accountNumber: string | null; bankName: string | null; failureReason: string | null } | null>(null);
  const router = useRouter();

  if (state.status === "approved") {
    return (
      <div role="status" className="flex flex-col gap-3 rounded-xl border border-success/40 bg-success/5 p-5">
        <p className="text-lg font-bold text-success-700">Identity approved</p>
        <p className="text-gray-800">Your identity is verified. You can now activate split rules and receive your salary.</p>
        {account?.status === "active" ? (
          <p className="text-gray-800">
            Your salary account is ready: <strong>{account.accountNumber}</strong> at {account.bankName}.
          </p>
        ) : account ? (
          <p className="text-gray-800">We could not create your salary account yet{account.failureReason ? `: ${account.failureReason}` : ""}. Retry from the dashboard.</p>
        ) : null}
        <button type="button" className={`${buttonClass.primary} w-fit`} onClick={() => router.push("/dashboard")}>
          Continue to the dashboard
        </button>
      </div>
    );
  }
  if (state.status === "pending_review") {
    return (
      <p role="status" className="rounded-xl border border-primary-200 bg-primary-50 p-4 text-primary-850">
        Your verification is with our team for review. We will email you when it is done.
      </p>
    );
  }

  const identityDone = state.identityStatus === "passed";
  return (
    <div className="flex flex-col gap-6">
      <ol className="flex flex-wrap gap-2 text-sm" aria-label="Verification steps">
        <li className="rounded-full bg-success/10 px-3 py-1 font-semibold text-success-700">1. Profile basics ✓</li>
        <li className={`rounded-full px-3 py-1 font-semibold ${identityDone ? "bg-success/10 text-success-700" : "bg-primary-50 text-primary-800"}`} aria-current={identityDone ? undefined : "step"}>
          2. Identity verification{identityDone ? " ✓" : ""}
        </li>
        <li className={`rounded-full px-3 py-1 font-semibold ${identityDone ? "bg-primary-50 text-primary-800" : "bg-gray-100 text-gray-700"}`} aria-current={identityDone ? "step" : undefined}>
          3. Biometrics liveness
        </li>
      </ol>
      <p className="flex items-center gap-2 text-sm text-gray-700">
        Status: <StatusPill status={state.status} />
      </p>
      {!identityDone ? (
        <IdentityStep state={state} onDone={setState} />
      ) : (
        <>
          <p className="text-sm text-gray-700">
            {state.idType?.toUpperCase()} {state.idMasked} verified.{" "}
            <button type="button" className="font-semibold text-primary-700 underline" onClick={() => setState({ ...state, identityStatus: "not_started" })}>
              Use a different number
            </button>
          </p>
          <LivenessStep
            state={state}
            onDone={(next, acct) => {
              setState(next);
              setAccount(acct);
            }}
          />
        </>
      )}
    </div>
  );
}

function IdentityStep({ state, onDone }: { state: KycState; onDone: (s: KycState) => void }) {
  const [idType, setIdType] = useState<"bvn" | "nin">(state.idType ?? "nin");
  const [idNumber, setIdNumber] = useState("");
  const [error, setError] = useState<string | null>(state.identityStatus === "failed" ? state.message : null);
  const [busy, setBusy] = useState(false);
  const fieldId = useId();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!/^\d{11}$/.test(idNumber)) return setError(`Enter your 11-digit ${idType.toUpperCase()}.`);
    setBusy(true);
    setError(null);
    const result = await api<KycState>("/kyc/identity", { body: { idType, idNumber } });
    setBusy(false);
    if (!result.ok) return setError(result.error.message);
    if (result.data.identityStatus !== "passed") setError(result.data.message ?? "We could not verify that number.");
    onDone(result.data);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium text-gray-800">Verify with</legend>
        <div className="flex gap-3">
          {(["nin", "bvn"] as const).map((type) => (
            <label key={type} className={`flex flex-1 cursor-pointer items-center gap-2 rounded-xl border p-4 ${idType === type ? "border-primary-700 bg-primary-50" : "border-gray-300"}`}>
              <input type="radio" name="idType" value={type} checked={idType === type} onChange={() => {
                  // A NIN and a BVN are different numbers: start fresh when the type changes.
                  setIdType(type);
                  setIdNumber("");
                  setError(null);
                }} className="size-4 accent-primary-700" />
              <span className="font-semibold text-gray-850">{type === "nin" ? "NIN" : "BVN"}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={fieldId} className="text-sm font-medium text-gray-800">
          {idType === "nin" ? "National Identification Number (NIN)" : "Bank Verification Number (BVN)"}
        </label>
        <input
          id={fieldId}
          inputMode="numeric"
          autoComplete="off"
          maxLength={11}
          value={idNumber}
          onChange={(e) => setIdNumber(e.target.value.replace(/\D/g, ""))}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${fieldId}-hint${error ? ` ${fieldId}-error` : ""}`}
          className={inputClass}
        />
        <p id={`${fieldId}-hint`} className="text-sm text-gray-700">
          11 digits. Sandbox test numbers: NIN 70123456789, BVN 22222222222. We only ever show the last four digits.
        </p>
        {error ? (
          <p id={`${fieldId}-error`} role="alert" className="text-sm text-danger-700">
            {error}
          </p>
        ) : null}
      </div>
      <button type="submit" className={buttonClass.primary} disabled={busy}>
        {busy ? "Checking…" : "Verify and continue"}
      </button>
    </form>
  );
}

type Account = { status: string; accountNumber: string | null; bankName: string | null; failureReason: string | null } | null;

function LivenessStep({ state, onDone }: { state: KycState; onDone: (s: KycState, account: Account) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(state.livenessStatus === "failed" ? state.message : null);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

  async function startCamera() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 } }, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
      requestAnimationFrame(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      });
    } catch {
      setError("We could not use your camera. Allow camera access in your browser, or upload a selfie below.");
    }
  }

  function takeShot() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const scale = Math.min(1, 720 / video.videoWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    setPhoto(canvas.toDataURL("image/jpeg", 0.85));
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setCameraOn(false);
  }

  function fromFile(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(jpeg|png)$/.test(file.type)) return setError("Upload a JPEG or PNG photo.");
    const reader = new FileReader();
    reader.onload = () => setPhoto(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(file);
  }

  async function submit() {
    if (!photo) return;
    setBusy(true);
    setError(null);
    const result = await api<{ kyc: KycState; salaryAccount: Account }>("/kyc/liveness", { body: { selfie: photo } });
    setBusy(false);
    if (!result.ok) return setError(result.error.message);
    if (result.data.kyc.status !== "approved") {
      setError(result.data.kyc.message ?? "The check did not pass. Try again.");
      setPhoto(null);
    }
    onDone(result.data.kyc, result.data.salaryAccount);
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-bold text-gray-850">Take a selfie</h2>
        <ul className="mt-1 list-disc pl-5 text-sm text-gray-700">
          <li>Face the camera in good light, with nothing covering your face.</li>
          <li>Use a live photo, not a picture of a photo or screen.</li>
          <li>{state.livenessAttemptsLeft} attempts left.</li>
        </ul>
      </div>
      {cameraOn ? (
        <div className="relative overflow-hidden rounded-modal bg-black">
          {/* Live camera preview; no audio track, so no captions are needed. */}
          <video ref={videoRef} autoPlay playsInline muted aria-label="Camera preview" className="w-full -scale-x-100" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-[12%_25%] rounded-[50%] border-4 border-white/80" />
        </div>
      ) : null}
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- a local data URL, not an optimisable asset
        <img src={photo} alt="Your selfie, ready to submit" className="w-full rounded-modal" />
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-danger-700">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        {!cameraOn && !photo ? (
          <button type="button" className={buttonClass.primary} onClick={startCamera}>
            Start camera
          </button>
        ) : null}
        {cameraOn ? (
          <button type="button" className={buttonClass.primary} onClick={takeShot}>
            Take shot
          </button>
        ) : null}
        {photo ? (
          <>
            <button type="button" className={buttonClass.primary} onClick={submit} disabled={busy}>
              {busy ? "Checking…" : "Submit selfie"}
            </button>
            <button type="button" className={buttonClass.secondary} onClick={() => setPhoto(null)} disabled={busy}>
              Retake
            </button>
          </>
        ) : null}
      </div>
      {!cameraOn && !photo ? (
        <label className="flex flex-col gap-1.5 text-sm text-gray-800">
          No camera? Upload a selfie instead
          <input type="file" accept="image/jpeg,image/png" capture="user" onChange={(e) => fromFile(e.target.files?.[0])} className="text-sm" />
        </label>
      ) : null}
    </div>
  );
}
