import { cookies } from "next/headers";
import { cities } from "@/lib/queries";
import AuthUserPicker from "@/components/AuthUserPicker";
import LoginGate from "@/components/LoginGate";
import { artistRequestStats } from "@/lib/queries";
import { getUserByToken } from "@/lib/auth";
import { getLocale } from "@/lib/i18n-server";
import { tr, trf, type DictKey } from "@/lib/i18n";

export const dynamic = "force-dynamic";
type SP = Promise<Record<string, string | undefined>>;

export const metadata = { title: "Request Artist" };

export default async function RequestPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const stats = artistRequestStats();
  const user = getUserByToken(cookies().get("pg_session")?.value);
  const locale = getLocale();
  const t = (key: DictKey) => tr(locale, key);
  const path = sp.artist ? `/request?artist=${encodeURIComponent(sp.artist)}` : "/request";
  return (
    <div className="space-y-5 max-w-[1440px] mx-auto px-4">
      <section>
        <h1 className="text-2xl font-black tracking-tight">{t("request.title")} — {t("request.sub")}</h1>
        <p className="text-sm text-muted mt-1">{t("request.paraA")} <b>{t("request.paraBold")}</b> {t("request.paraC")}</p>
      </section>

      {user
        ? <AuthUserPicker cities={cities()} prefillArtist={sp.artist || ""} />
        : <LoginGate locale={locale} bodyKey="gate.requestBody" path={path} />}

      <section>
        <h2 className="font-bold text-sm mb-2">{t("request.loudest")}</h2>
        {stats.length === 0 ? (
          <p className="text-sm text-muted rounded-xl border border-dashed border-line bg-zinc-900 p-6 text-center">{t("request.empty")}</p>
        ) : (
          <ul className="space-y-2">
            {stats.map((s, i) => (
              <li key={`${s.slug}-${s.city}`} className="flex items-center justify-between rounded border border-line bg-zinc-900 px-4 py-2.5">
                <span className="text-sm"><b>{i + 1}. {s.name}</b> <span className="text-muted">{trf(locale, "request.inCity", { city: s.city })}</span></span>
                <span className="text-sm font-black text-accent">{trf(locale, "request.count", { n: s.requests })}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
