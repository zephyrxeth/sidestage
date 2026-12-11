"use client";
import { useEffect, useState } from "react";
import { useLang } from "./LangProvider";

const KEY = "sidestage_theme";

/* Same sun/moon line icons as the leave a mark prototype dock. */
function SunIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}
function MoonIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}


export default function ThemeToggle({ row = false }: { row?: boolean }) {
  const { t } = useLang();
  const [light, setLight] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLight(document.documentElement.classList.contains("light"));
    setReady(true);
  }, []);

  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const next = !document.documentElement.classList.contains("light");
    const apply = () => {
      document.documentElement.classList.toggle("light", next);
      try { localStorage.setItem(KEY, next ? "light" : "dark"); } catch {}
      setLight(next);
    };
    /* Skiper26-style circle reveal (View Transition API): the new
       theme blooms out from the toggle button with a soft edge.
       Falls back to an instant switch where unsupported. */
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    if (!doc.startViewTransition ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    const transition = doc.startViewTransition(apply);
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 650,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    }).catch(() => { /* transition skipped */ });
  }

  if (row) {
    return (
      <button
        type="button"
        onClick={toggle}
        className="w-full flex items-center gap-3 px-5 py-3 text-sm font-semibold text-zinc-200 hover:bg-white/10 border-t border-white/10"
        aria-pressed={ready ? light : undefined}
      >
        <span className="w-6 flex justify-center" aria-hidden="true">{light ? <MoonIcon size={20} /> : <SunIcon size={20} />}</span>
        {light ? t("theme.dark") : t("theme.light")}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? t("theme.toDarkAria") : t("theme.toLightAria")}
      className="glass rounded-xl w-10 h-10 flex items-center justify-center text-lg focus-visible:ring-2 focus-visible:ring-red-400/60 focus-visible:outline-none"
    >
      <span aria-hidden="true" className="flex">{ready && light ? <MoonIcon /> : <SunIcon />}</span>
    </button>
  );
}
