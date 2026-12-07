"use client";
import { useState, type ReactNode } from "react";
import { useLang } from "./LangProvider";
export default function CardsWip({ children }: { children: ReactNode }) {
  const { t } = useLang();
  const [revealed, setRevealed] = useState(false);
  return (
    <div>
      {/* eye toggle — outside the blur, works both ways */}
      <div className="flex justify-center pb-2">
        <button
          type="button"
          onClick={() => setRevealed(r => !r)}
          aria-label={revealed ? t("cards.hide") : t("cards.show")}
          aria-pressed={revealed}
          className="rounded-full border border-white/15 bg-white/[0.04] p-2.5 text-zinc-300 transition hover:border-red-400/60 hover:text-white"
        >
          {revealed ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12A3 3 0 1 1 9.88 9.88"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
          )}
        </button>
      </div>
      <div className="relative">
        <div className={`transition-[filter,opacity] duration-700 ease-out ${revealed ? "" : "blur-md brightness-[0.35] opacity-40 pointer-events-none select-none"}`} aria-hidden={!revealed}>
          {children}
        </div>
        {!revealed && (
          <button type="button" onClick={() => setRevealed(true)} className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-black/60 px-6 py-3 text-xs font-bold uppercase tracking-[0.25em] text-zinc-100 backdrop-blur transition hover:border-red-400/60 hover:text-white">
            {t("home.wip")}
          </button>
        )}
      </div>
    </div>
  );
}
