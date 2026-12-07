"use client";
import { useState, type ReactNode } from "react";
export default function CardsWip({ children }: { children: ReactNode }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="relative">
      <div className={revealed ? "" : "blur-md brightness-[0.35] pointer-events-none select-none"} aria-hidden={!revealed}>
        {children}
      </div>
      {!revealed && (
        <button type="button" onClick={() => setRevealed(true)} className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-black/60 px-6 py-3 text-xs font-bold uppercase tracking-[0.25em] text-zinc-100 backdrop-blur transition hover:border-red-400/60 hover:text-white">
          (work in progress)
        </button>
      )}
    </div>
  );
}
