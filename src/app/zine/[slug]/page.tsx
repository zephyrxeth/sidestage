import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fieldNotes, getFieldNote } from "@/lib/field-notes";
import { getLocale } from "@/lib/i18n-server";
import { tr, trf, type DictKey } from "@/lib/i18n";

type Params = Promise<{ slug: string }>;

/** article 1 → cat1, article 2 → cat2 (same mapping as the /zine index) */
const CATS: DictKey[] = ["zine.cat1", "zine.cat2"];

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const a = getFieldNote(slug);
  return a ? { title: a.title, description: a.subtitle } : {};
}

export default async function ZineArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const a = getFieldNote(slug);
  if (!a) notFound();
  const index = fieldNotes.findIndex((n) => n.id === a.id);
  const locale = getLocale();
  return (
    <div className="zine">
      <article className="zine-inner zine-article">
        <Link href="/zine" className="zine-back"><span aria-hidden="true">←</span> {tr(locale, "zine.back")}</Link>
        <p className="zine-meta">
          {tr(locale, CATS[index] ?? "zine.cat1")} • {String(index + 1).padStart(2, "0")} • {trf(locale, "zine.minRead", { n: a.readMinutes })}
        </p>
        <h1 className="zine-article-title">{a.title}</h1>
        <p className="zine-article-lead">{a.subtitle}</p>
        <figure className="zine-article-image">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={a.image} alt="" />
        </figure>
        <div className="zine-article-body">
          {a.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <Link href="/zine" className="zine-back zine-back-end"><span aria-hidden="true">←</span> {tr(locale, "zine.back")}</Link>
      </article>
    </div>
  );
}
