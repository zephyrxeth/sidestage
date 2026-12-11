"use client";

// "Cities that make noise" — the homepage city stage, driven by live data: cities ranked by
// public event count (lib/queries.ts topCities). Styled in the site's native vocabulary
// (theme-aware page background, site heading + .stroke-text, text-muted, .card glass panel);
// the row/photo specifics live in the .cities-* block of globals.css.
import Link from "next/link";
import { useState } from "react";
import { useLang } from "./LangProvider";
import { dict, type DictKey } from "@/lib/i18n";

export type StageCity = { name: string; count: number; poster: string | null; slug: string | null };

const FALLBACK_POSTER = "/hero-bg.jpg";

/** small-label style shared with the footer headings */
const LABEL = "text-[12px] font-bold uppercase tracking-[0.12em]";

const ArrowUpRight = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12" /></svg>
);

/** cities.blurb.<lowercased name>, or cities.blurb.default */
function blurbKey(name: string): DictKey {
  const k = `cities.blurb.${name.toLowerCase()}`;
  return (Object.prototype.hasOwnProperty.call(dict.en, k) ? k : "cities.blurb.default") as DictKey;
}

export default function CitiesStage({ cities, total }: { cities: StageCity[]; total: number }) {
  const { t, tf } = useLang();
  const [active, setActive] = useState(0);
  if (cities.length === 0) return null;
  const city = cities[Math.min(active, cities.length - 1)];

  return (
    <section className="cities-stage px-4 py-12 max-w-[1440px] mx-auto" aria-labelledby="cities-stage-title">
      {/* a plain div, not <header>: the site chrome's `html.is-scrolled header > div` frosting
          (meant for the nav pill) would otherwise blur + shadow this row's blocks */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <p className={`flex items-center gap-2 text-red-500 ${LABEL}`}>
            <span className="inline-block h-1.5 w-1.5 bg-[#C2071C]" aria-hidden="true" /> {t("cities.eyebrow")}
          </p>
          <h2 id="cities-stage-title" className="mt-3 text-3xl sm:text-5xl font-black uppercase tracking-tight">
            <span className="block">{t("cities.titleA")}</span>
            <span className="block stroke-text">{t("cities.titleB")}</span>
          </h2>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-8 md:shrink-0">
          <p className="flex flex-col">
            <strong className="cities-total text-5xl sm:text-6xl leading-none tracking-tight text-red-500">{total}</strong>
            <span className={`mt-1.5 text-muted ${LABEL}`}>{t("cities.unit")}</span>
          </p>
          <p className="text-sm text-muted leading-relaxed sm:max-w-[240px]">{t("cities.lede")}</p>
        </div>
      </div>

      <div className="grid items-center gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-14">
        <div className="min-w-0">
          {cities.map((c, i) => (
            <button
              key={c.name}
              type="button"
              className={`cities-row${i === active ? " is-active" : ""}`}
              aria-pressed={i === active}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <span className={`cities-row-label ${LABEL}`}>{String(i + 1).padStart(2, "0")}</span>
              <span className="cities-row-name">{c.name}</span>
              <span className={`cities-row-label cities-row-count ${LABEL}`}>{tf("cities.count", { n: c.count })}</span>
              <span className="cities-row-arrow"><ArrowUpRight size={24} /></span>
            </button>
          ))}
          <Link href="/explore" className={`cities-all ${LABEL}`}>
            <span>{tf("cities.seeAll", { n: total })}</span>
            <ArrowUpRight size={18} />
          </Link>
        </div>

        <Link href={`/explore?city=${encodeURIComponent(city.name)}`} className="card cities-card" aria-label={`${city.name} — ${tf("cities.count", { n: city.count })}`}>
          <span className="cities-card-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={city.name} src={city.poster || FALLBACK_POSTER} alt="" loading="lazy" />
            <span className="cities-card-name" key={`n-${city.name}`}>{city.name}</span>
          </span>
          <span className="flex items-start justify-between gap-4 px-1 pt-3.5 pb-0.5">
            <span className="text-sm leading-relaxed">{t(blurbKey(city.name))}</span>
            <span className={`shrink-0 text-red-500 ${LABEL}`}>{t("cities.clickHint")}</span>
          </span>
        </Link>
      </div>
    </section>
  );
}
