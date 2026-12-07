import { scoutProfile } from "@/lib/queries";
import { notFound } from "next/navigation";
import { getLocale } from "@/lib/i18n-server";
import { tr, trf } from "@/lib/i18n";

export const dynamic = "force-dynamic";
type Params = Promise<{ id: string }>;

export default async function ScoutPage({ params }: { params: Params }) {
  const { id } = await params;
  const p = scoutProfile(Number(id));
  if (!p) notFound();
  const locale = getLocale();
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-black tracking-tight">{p.user.display_name}</h1>
        <p className="text-sm text-muted">{trf(locale, "scout.since", { date: p.user.created_at.slice(0, 10) })} · <b className="text-accent">{trf(locale, "scout.points", { n: p.points })}</b> <span className="text-xs">{tr(locale, "scout.pointsNote")}</span></p>
      </header>
      <section className="space-y-2">
        <h2 className="font-bold text-sm">{tr(locale, "scout.contributions")}</h2>
        {p.contributions.length === 0 ? <p className="text-sm text-muted">{tr(locale, "scout.none")}</p> : p.contributions.map((c, i) => (
          <div key={i} className="flex justify-between rounded border border-line bg-zinc-900 px-3 py-2 text-sm">
            <span><a className="underline decoration-line hover:text-accent" href={`/event/${c.slug}`}>{c.title}</a> <span className="text-xs text-muted">({c.contribution_type})</span></span>
            <span className={c.validation_status === "validated" ? "badge-verified" : c.validation_status === "rejected" ? "badge-rejected" : "badge-pending"}>{c.validation_status}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
