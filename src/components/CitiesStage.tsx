"use client";

// "Cities that make noise" — the homepage city stage, after the experiment's CityExplorer,
// driven by live data: cities ranked by public event count (lib/queries.ts topCities).
import Link from "next/link";
import { useState } from "react";
import { useLang } from "./LangProvider";
import { dict, type DictKey } from "@/lib/i18n";

export type StageCity = { name: string; count: number; poster: string | null; slug: string | null };

const FALLBACK_POSTER = "/hero-bg.jpg";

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
    <section className="cities-stage" aria-labelledby="cities-stage-title">
      <div className="cities-stage-inner">
        <header className="cities-head">
          <div>
            <p className="cities-eyebrow"><span className="cities-dot" aria-hidden="true" /> {t("cities.eyebrow")}</p>
            <h2 id="cities-stage-title" className="cities-title">
              <span>{t("cities.titleA")}</span>
              <span className="cities-title-b">{t("cities.titleB")}</span>
            </h2>
          </div>
          <div className="cities-head-right">
            <p className="cities-total">
              <strong>{total}</strong>
              <span>{t("cities.unit")}</span>
            </p>
            <p className="cities-lede">{t("cities.lede")}</p>
          </div>
        </header>

        <div className="cities-body">
          <div className="cities-list">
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
                <span className="cities-row-index">{String(i + 1).padStart(2, "0")}</span>
                <span className="cities-row-name">{c.name}</span>
                <span className="cities-row-count">{tf("cities.count", { n: c.count })}</span>
                <span className="cities-row-arrow"><ArrowUpRight size={26} /></span>
              </button>
            ))}
            <Link href="/explore" className="cities-all">
              <span>{tf("cities.seeAll", { n: total })}</span>
              <ArrowUpRight size={18} />
            </Link>
          </div>

          <Link href={`/explore?city=${encodeURIComponent(city.name)}`} className="cities-card" aria-label={`${city.name} — ${tf("cities.count", { n: city.count })}`}>
            <span className="cities-card-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={city.name} src={city.poster || FALLBACK_POSTER} alt="" loading="lazy" />
              <span className="cities-card-name" key={`n-${city.name}`}>{city.name}</span>
            </span>
            <span className="cities-card-foot">
              <span className="cities-card-blurb">{t(blurbKey(city.name))}</span>
              <span className="cities-card-hint">{t("cities.clickHint")}</span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
