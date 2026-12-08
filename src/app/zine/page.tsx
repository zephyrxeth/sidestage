import Link from "next/link";
import type { Metadata } from "next";
import { fieldNotes } from "@/lib/field-notes";
import { getLocale } from "@/lib/i18n-server";
import { tr, trf, type DictKey } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Zine",
  description: "SIDESTAGE zine: field notes from the crowd.",
};

/** article 1 → cat1, article 2 → cat2 */
const ZINE_CATS: DictKey[] = ["zine.cat1", "zine.cat2"];

export default function ZinePage() {
  const locale = getLocale();
  const t = (key: DictKey) => tr(locale, key);
  return (
    <div className="zine">
      <div className="zine-inner">
        <header className="zine-head">
          <div>
            <p className="zine-eyebrow"><span className="zine-dot" aria-hidden="true" /> ZINE</p>
            <h1 className="zine-title">
              CATATAN <em>lapangan.</em>
            </h1>
          </div>
          <p className="zine-intro">{t("zine.intro")}</p>
        </header>
        <hr className="zine-rule" />
        <ul className="zine-cards">
          {fieldNotes.map((a, i) => (
            <li key={a.id} className={i === 0 ? "zine-card zine-card-lead" : "zine-card"}>
              <Link href={`/zine/${a.id}`} className="zine-card-link">
                <span className="zine-card-image">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.image} alt="" loading={i === 0 ? "eager" : "lazy"} />
                </span>
                <span className="zine-meta">
                  {t(ZINE_CATS[i] ?? "zine.cat1")} • {String(i + 1).padStart(2, "0")} • {trf(locale, "zine.minRead", { n: a.readMinutes })}
                </span>
                <span className="zine-card-title">{a.title}</span>
                <span className="zine-card-sub">{a.subtitle}</span>
                <span className="zine-card-cta">{t("zine.read")} <span aria-hidden="true">↗</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
