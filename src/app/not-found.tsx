import Link from "next/link";
import { getLocale } from "@/lib/i18n-server";
import { tr, type DictKey } from "@/lib/i18n";

export default function NotFound() {
  const locale = getLocale();
  const t = (key: DictKey) => tr(locale, key);
  return (
    <div className="text-center py-24">
      <p className="text-8xl font-black tracking-tighter text-red-400">404</p>
      <h1 className="font-bold text-xl uppercase mt-3">{t("nf.title")}</h1>
      <p className="text-sm text-muted mt-2 max-w-sm mx-auto">{t("nf.body")}</p>
      <div className="mt-6 flex justify-center gap-3 flex-wrap">
        <Link href="/" className="btn">{t("nf.back")}</Link>
        <Link href="/explore" className="btn-ghost">{t("nav.explore")}</Link>
        <Link href="/request" className="btn-ghost">{t("nf.request")}</Link>
      </div>
    </div>
  );
}
