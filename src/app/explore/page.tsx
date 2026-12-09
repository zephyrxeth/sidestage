import { Suspense } from "react";
import { searchEvents, cities, genres } from "@/lib/queries";
import EventCard from "@/components/EventCard";
import FilterForm from "@/components/FilterForm";
import { getLocale } from "@/lib/i18n-server";
import { tr, trf, type DictKey } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const metadata = { title: "Explore — SIDESTAGE" };

type SP = Promise<Record<string, string | undefined>>;

export default async function Explore({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = sp.q || "", city = sp.city || "", genre = sp.genre || "",
    type = sp.type || "", from = sp.from || "", to = sp.to || "",
    sort = (sp.sort || "soonest") as "soonest" | "latest" | "newest";
  const events = searchEvents({ q, city, genre, type, from, to, sort });
  const locale = getLocale();
  const t = (key: DictKey) => tr(locale, key);

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto px-4">
      <header className="pt-4">
        <h1 className="text-4xl font-black uppercase tracking-tight">
          {t("explore.headingA")} <span className="stroke-text">sidestage</span>
        </h1>
        <p className="text-sm text-muted mt-1">{trf(locale, "explore.count", { n: events.length })}</p>
      </header>

      {/* sticky filter bar */}
      <FilterForm className="sticky top-16 z-20 glass-strong rounded-2xl p-2.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <input name="q" defaultValue={q} placeholder={t("explore.searchPlaceholder")} aria-label={t("explore.searchAria")} className="input col-span-2 !py-1.5 max-md:min-h-[40px] text-sm sm:flex-1 sm:min-w-[140px]" />
        <select name="city" defaultValue={city} aria-label={t("filter.cityAria")} className="input !py-1.5 max-md:min-h-[40px] text-sm">
          <option value="">{t("filter.allCities")}</option>
          {cities().map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
        <select name="genre" defaultValue={genre} aria-label={t("filter.genreAria")} className="input !py-1.5 max-md:min-h-[40px] text-sm">
          <option value="">{t("filter.allGenres")}</option>
          {genres().map(g => <option key={g.id} value={g.name}>{g.name}</option>)}
        </select>
        <select name="type" defaultValue={type} aria-label={t("filter.typeAria")} className="input !py-1.5 max-md:min-h-[40px] text-sm">
          <option value="">{t("filter.allTypes")}</option>
          <option value="gig">{t("type.gig")} ♪</option>
          <option value="concert">{t("type.concert")} ◉</option>
          <option value="festival">{t("type.festival")} ✷</option>
        </select>
        <input type="date" name="from" defaultValue={from || ""} aria-label={t("filter.fromAria")} className="input !py-1.5 max-md:min-h-[40px] text-sm" />
        <input type="date" name="to" defaultValue={to || ""} aria-label={t("filter.toAria")} className="input !py-1.5 max-md:min-h-[40px] text-sm" />
        <select name="sort" defaultValue={sort || "soonest"} aria-label={t("filter.sortAria")} className="input !py-1.5 max-md:min-h-[40px] text-sm">
          <option value="soonest">{t("filter.sortSoonest")}</option>
          <option value="latest">{t("filter.sortLatest")}</option>
          <option value="newest">{t("filter.sortNewest")}</option>
        </select>
        <button className="btn col-span-2 !py-1.5 max-md:min-h-[40px] text-sm sm:col-span-1 sm:!px-4">{t("filter.submit")}</button>
        {(q || city || genre || type || from || to) && (
          <a href="/explore" className="max-md:inline-flex max-md:items-center max-md:min-h-[40px] text-xs text-red-300 underline shrink-0">{t("filter.reset")}</a>
        )}
      </FilterForm>

      <Suspense fallback={null}>
        {events.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center">
            <p className="font-bold text-lg uppercase">{t("explore.emptyTitle")}</p>
            <p className="text-sm text-muted mt-1">{t("explore.emptyBody")}</p>
            <a href="/request" className="btn mt-4 inline-block">{t("explore.emptyCta")}</a>
          </div>
        ) : (
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pb-6">
            {events.map((e, i) => (
              <li key={e.id} data-reveal style={{ "--reveal-delay": `${(i % 5) * 60}ms` } as React.CSSProperties}>
                <EventCard e={e} locale={locale} />
              </li>
            ))}
          </ul>
        )}
      </Suspense>
    </div>
  );
}
