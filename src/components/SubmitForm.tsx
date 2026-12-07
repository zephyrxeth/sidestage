"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "./LangProvider";

export default function SubmitForm({ cities }: { cities: { id: number; name: string; venues: { id: number; name: string }[] }[] }) {
  const { t, tf } = useLang();
  const [form, setForm] = useState({ title: "", type: "gig", starts_at: "", city_id: cities[0]?.id || "", venue_id: "", venue_text: "", description: "", source_url: "", source_type: "instagram", ticket_url: "", price_info: "", artist_names: "" });
  const [poster, setPoster] = useState<{ poster_path: string } | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; link?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));
  const city = cities.find(c => c.id === Number(form.city_id));

  async function uploadPoster(file: File) {
    const fd = new FormData(); fd.append("file", file);
    const r = await fetch("/api/upload", { method: "POST", body: fd });
    const d = await r.json();
    if (r.ok) setPoster(d); else setMsg({ ok: false, text: d.error });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      const payload = { ...form, city_id: Number(form.city_id), venue_id: form.venue_id ? Number(form.venue_id) : null, artist_names: form.artist_names.split(",").map(s => s.trim()).filter(Boolean) };
      const r = await fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await r.json();
      if (r.status === 401) setMsg({ ok: false, text: t("sf.needLogin") });
      else if (r.status === 409) setMsg({ ok: false, text: tf("sf.duplicate", { title: d.duplicate_of?.title ?? "" }) });
      else if (r.ok) { setMsg({ ok: true, text: t("sf.success"), link: d.slug }); router.refresh(); }
      else setMsg({ ok: false, text: d.error || t("common.failed") });
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="rounded-xl border border-line bg-zinc-900 p-4 space-y-3">
        <label className="block text-sm"><span className="text-muted text-xs">{t("sf.title")}</span>
          <input className="input mt-1" value={form.title} onChange={e => set("title", e.target.value)} required maxLength={140} /></label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block text-sm"><span className="text-muted text-xs">{t("sf.type")}</span>
            <select className="input mt-1" value={form.type} onChange={e => set("type", e.target.value)}>
              <option value="gig">{t("type.gig")}</option><option value="concert">{t("type.concert")}</option><option value="festival">{t("type.festival")}</option>
            </select></label>
          <label className="block text-sm"><span className="text-muted text-xs">{t("sf.startsAt")}</span>
            <input className="input mt-1" type="datetime-local" value={form.starts_at} onChange={e => set("starts_at", e.target.value)} required /></label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block text-sm"><span className="text-muted text-xs">{t("sf.city")}</span>
            <select className="input mt-1" value={form.city_id} onChange={e => { set("city_id", e.target.value); set("venue_id", ""); }}>
              {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></label>
          <label className="block text-sm"><span className="text-muted text-xs">{t("sf.venue")}</span>
            <select className="input mt-1" value={form.venue_id} onChange={e => set("venue_id", e.target.value)}>
              <option value="">{t("sf.venueManual")}</option>
              {city?.venues.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select></label>
        </div>
        <label className="block text-sm"><span className="text-muted text-xs">{t("sf.venueText")}</span>
          <input className="input mt-1" value={form.venue_text} onChange={e => set("venue_text", e.target.value)} maxLength={200} /></label>
        <label className="block text-sm"><span className="text-muted text-xs">{t("sf.lineup")}</span>
          <input className="input mt-1" value={form.artist_names} onChange={e => set("artist_names", e.target.value)} placeholder="Band A, Band B" /></label>
        <label className="block text-sm"><span className="text-muted text-xs">{t("sf.description")}</span>
          <textarea className="input mt-1" rows={3} value={form.description} onChange={e => set("description", e.target.value)} maxLength={2000} /></label>
        <label className="block text-sm"><span className="text-muted text-xs">{t("sf.price")}</span>
          <input className="input mt-1" value={form.price_info} onChange={e => set("price_info", e.target.value)} placeholder={t("sf.pricePlaceholder")} /></label>
      </div>

      <div className="rounded-xl border border-line bg-zinc-900 p-4 space-y-3">
        <p className="text-sm font-bold">{t("sf.sourceHeading")} <span className="font-normal text-muted text-xs">{t("sf.sourceHint")}</span></p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block text-sm"><span className="text-muted text-xs">{t("sf.sourceType")}</span>
            <select className="input mt-1" value={form.source_type} onChange={e => set("source_type", e.target.value)}>
              {["instagram", "x", "tiktok", "website", "ticketing", "other"].map(s => <option key={s} value={s}>{s}</option>)}
            </select></label>
          <label className="block text-sm"><span className="text-muted text-xs">{t("sf.sourceUrl")}</span>
            <input className="input mt-1" type="url" value={form.source_url} onChange={e => set("source_url", e.target.value)} placeholder="https://instagram.com/…" required /></label>
        </div>
        <label className="block text-sm"><span className="text-muted text-xs">{t("sf.poster")}</span>
          <input className="input mt-1" type="file" accept="image/png,image/jpeg,image/webp" onChange={e => e.target.files?.[0] && uploadPoster(e.target.files[0])} /></label>
        {poster && <p className="text-sm text-emerald-700">{t("sf.posterOk")}</p>}
        <label className="block text-sm"><span className="text-muted text-xs">{t("sf.ticket")}</span>
          <input className="input mt-1" type="url" value={form.ticket_url} onChange={e => set("ticket_url", e.target.value)} placeholder="https://…" /></label>
      </div>

      {msg && <div className={`rounded-lg px-4 py-3 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>
        {msg.text} {msg.link && <Link href={`/event/${msg.link}`} className="underline">{t("sf.viewEvent")}</Link>}
      </div>}
      <button className="btn w-full sm:w-auto" disabled={busy}>{busy ? t("sf.sending") : t("sf.submit")}</button>
      <p className="text-[11px] text-muted">{t("sf.note")}</p>
    </form>
  );
}
