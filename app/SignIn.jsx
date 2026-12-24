"use client";
import { signIn } from "next-auth/react";
import { useState } from "react";
export default function SignIn({ denied = false, unavailable = false }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function login() {
    setBusy(true);
    try {
      await signIn("google", { callbackUrl: "/" });
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }
  return (
    <div className="gate">
      <div className="gateCard">
        <strong>
          <svg width="34" height="36" viewBox="0 0 34 36" aria-hidden="true">
            <path fill="#87d9c4" d="M1 8L21 2V28L1 34Z" />
            <path fill="#087968" d="M9 2H32V10H18V15H29V23H18V34H9Z" />
          </svg>
          Folio
        </strong>
        <h1>
          {unavailable
            ? "Sign-in unavailable"
            : denied
              ? "Access denied"
              : "Sign in to Folio"}
        </h1>
        <p>
          {unavailable
            ? "Contact the site owner to finish setting up sign-in."
            : denied
              ? "This Google account doesn’t have access. Try an approved account."
              : "Use an approved Google account to open the PDF editor."}
        </p>
        {!unavailable && (
          <button onClick={login} disabled={busy}>
            {busy
              ? "Connecting…"
              : denied
                ? "Use another Google account"
                : "Sign in with Google"}
          </button>
        )}
        {failed && (
          <p role="alert">Couldn’t start sign-in. Please try again.</p>
        )}
        <small>PDFs stay on your device.</small>
      </div>
    </div>
  );
}
