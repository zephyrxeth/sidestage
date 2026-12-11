"use client";

import { useEffect, useState } from "react";

/* Entry page: the site sits blurred behind a WORK IN PROGRESS
   veil; tapping anywhere reveals it. Once per session. */
export default function EntryGate() {
  const [state, setState] = useState<"hidden" | "shown" | "leaving">("hidden");

  useEffect(() => {
    try {
      if (!sessionStorage.getItem("ss_entry_seen")) setState("shown");
    } catch {
      setState("shown");
    }
  }, []);

  useEffect(() => {
    if (state === "shown") {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = prev; };
    }
  }, [state]);

  if (state === "hidden") return null;

  const reveal = () => {
    try { sessionStorage.setItem("ss_entry_seen", "1"); } catch { /* private mode */ }
    setState("leaving");
    setTimeout(() => setState("hidden"), 750);
  };

  return (
    <div
      role="button"
      aria-label="Work in progress — tap anywhere to enter"
      onClick={reveal}
      className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center px-6 text-center select-none"
      style={{
        backdropFilter: state === "leaving" ? "blur(0px)" : "blur(22px) saturate(0.85)",
        WebkitBackdropFilter: state === "leaving" ? "blur(0px)" : "blur(22px) saturate(0.85)",
        background: state === "leaving" ? "rgba(5,5,8,0)" : "rgba(5,5,8,0.45)",
        opacity: state === "leaving" ? 0 : 1,
        transition: "opacity 0.75s ease, backdrop-filter 0.75s ease, background 0.75s ease",
      }}
    >
      <p className="mb-4 text-xs font-semibold tracking-[0.45em] text-white/70">
        SIDESTAGE
      </p>
      <h1 className="text-5xl font-black leading-[0.95] tracking-tight text-white sm:text-7xl">
        WORK IN
        <br />
        <span style={{ color: "#C2071C" }}>PROGRESS</span>
      </h1>
      <p className="mt-8 animate-pulse text-sm tracking-[0.25em] text-white/60">
        TAP ANYWHERE
      </p>
    </div>
  );
}
