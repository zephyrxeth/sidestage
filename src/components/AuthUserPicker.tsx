"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "./LangProvider";

export default function AuthUserPicker({ cities, prefillArtist }: { cities: { id: number; name: string }[]; prefillArtist?: string }) {
  const { t, tf } = useLang();
  const [artist, setArtist] = useState(prefillArtist || "");
  const [cityId, setCityId] = useState(cities[0]?.id || "");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      const r = await fetch("/api/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ artist_name: artist, city_id: cityId }) });
      const d = await r.json();
      if (r.status === 401) setMsg({ ok: false, text: t("picker.needLogin") });
      else if (r.ok) { setMsg({ ok: true, text: tf("picker.success", { n: d.total_requests }) }); router.refresh(); }
      else setMsg({ ok: false, text: d.error || t("common.failed") });
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-line bg-zinc-900 p-4 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-muted text-xs">{t("picker.artist")}</span>
          <input className="input mt-1" value={artist} onChange={e => setArtist(e.target.value)} placeholder={t("picker.placeholder")} required />
        </label>
        <label className="block text-sm">
          <span className="text-muted text-xs">{t("picker.city")}</span>
          <select className="input mt-1" value={cityId} onChange={e => setCityId(Number(e.target.value))}>
            {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      </div>
      {msg && <p className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.text} {msg.text === t("picker.needLogin") && <a href="/login?next=/request" className="underline">{t("gate.login")}</a>}</p>}
      <button className="btn" disabled={busy || !artist}>{busy ? t("picker.sending") : t("picker.submit")}</button>
    </form>
  );
}
