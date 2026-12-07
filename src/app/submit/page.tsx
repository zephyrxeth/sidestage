import { cookies } from "next/headers";
import { cities } from "@/lib/queries";
import { db } from "@/db";
import SubmitForm from "@/components/SubmitForm";
import LoginGate from "@/components/LoginGate";
import { getUserByToken } from "@/lib/auth";
import { getLocale } from "@/lib/i18n-server";
import { tr, type DictKey } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const metadata = { title: "Submit Event" };

export default function SubmitPage() {
  const user = getUserByToken(cookies().get("pg_session")?.value);
  const locale = getLocale();
  const t = (key: DictKey) => tr(locale, key);
  const header = (
    <section>
      <h1 className="text-2xl font-black tracking-tight">{t("submit.title")}</h1>
      <p className="text-sm text-muted mt-1">{t("submit.introA")} <b>{t("submit.introBold")}</b> {t("submit.introC")}</p>
    </section>
  );
  if (!user) {
    return (
      <div className="space-y-5 max-w-[1440px] mx-auto px-4">
        {header}
        <LoginGate locale={locale} bodyKey="gate.submitBody" path="/submit" />
      </div>
    );
  }
  const cityRows = cities();
  const venues = db.prepare("SELECT id, name, city_id FROM venues").all() as any[];
  const enriched = cityRows.map(c => ({ ...c, venues: venues.filter(v => v.city_id === c.id).map(v => ({ id: v.id, name: v.name })) }));
  return (
    <div className="space-y-5 max-w-[1440px] mx-auto px-4">
      {header}
      <SubmitForm cities={enriched as any} />
    </div>
  );
}
