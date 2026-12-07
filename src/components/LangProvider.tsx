"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { tr, trf, type DictKey, type Locale } from "@/lib/i18n";

type LangValue = {
  locale: Locale;
  t: (key: DictKey) => string;
  tf: (key: DictKey, vars: Record<string, string | number>) => string;
};

const LangContext = createContext<LangValue>({
  locale: "en",
  t: key => tr("en", key),
  tf: (key, vars) => trf("en", key, vars),
});

export default function LangProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo<LangValue>(() => ({
    locale,
    t: key => tr(locale, key),
    tf: (key, vars) => trf(locale, key, vars),
  }), [locale]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}
