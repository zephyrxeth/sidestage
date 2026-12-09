"use client";
import { useRouter } from "next/navigation";
import { LANG_COOKIE } from "@/lib/i18n";
import { useLang } from "./LangProvider";

export default function LangToggle() {
  const { locale, t } = useLang();
  const router = useRouter();

  function toggle() {
    const next = locale === "en" ? "id" : "en";
    document.cookie = `${LANG_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("lang.aria")}
      className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 max-md:min-h-[44px] text-xs hover:bg-white/[0.06] transition"
    >
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/></svg>
      <span className={locale === "en" ? "text-zinc-100 font-bold" : "text-zinc-500"}>EN</span>
      <span className={locale === "id" ? "text-zinc-100 font-bold" : "text-zinc-500"}>ID</span>
    </button>
  );
}
