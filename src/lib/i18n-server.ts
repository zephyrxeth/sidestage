// Server-only: reads the visitor's language from the `ss_lang` cookie.
// Client components must never import this file (use useLang() from LangProvider instead).
import { cookies } from "next/headers";
import { DEFAULT_LOCALE, LANG_COOKIE, isLocale, type Locale } from "./i18n";

export function getLocale(): Locale {
  const v = cookies().get(LANG_COOKIE)?.value;
  return isLocale(v) ? v : DEFAULT_LOCALE;
}
