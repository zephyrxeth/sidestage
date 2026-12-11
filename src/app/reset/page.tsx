"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function ResetForm() {
  const token = useSearchParams().get("token") || "";
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password needs at least 8 characters.");
      setState("error");
      return;
    }
    setState("busy");
    try {
      const r = await fetch("/api/auth/reset-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError(data.error || "Something went wrong, try again.");
        setState("error");
        return;
      }
      setState("done");
    } catch {
      setError("Couldn't reach the server, try again.");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="mx-auto max-w-sm px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Password updated.</h1>
        <p className="mt-3 text-sm opacity-70">Log in with your new password.</p>
        <a href="/letters" className="mt-6 inline-block underline underline-offset-4">
          Back to Letters
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm px-4 py-24">
      <h1 className="text-2xl font-bold">Set a new password</h1>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="new password (min 8 characters)"
        autoComplete="new-password"
        className="mt-6 w-full rounded-xl border border-white/15 bg-transparent px-4 py-3"
      />
      {state === "error" && <p className="mt-3 text-sm text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={state === "busy" || !token}
        className="mt-4 w-full rounded-xl bg-[#C2071C] px-4 py-3 font-semibold text-white disabled:opacity-50"
      >
        {state === "busy" ? "Saving…" : "Save new password"}
      </button>
      {!token && (
        <p className="mt-3 text-sm text-red-400">This link is missing its token.</p>
      )}
    </form>
  );
}

export default function ResetPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
