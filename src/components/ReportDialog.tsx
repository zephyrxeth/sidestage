"use client";
import { useState } from "react";
import type { DictKey } from "@/lib/i18n";
import { useLang } from "./LangProvider";

const REASONS: [string, DictKey][] = [
  ["wrong_date", "report.reasonWrongDate"], ["cancelled", "report.reasonCancelled"], ["duplicate", "report.reasonDuplicate"],
  ["suspicious_link", "report.reasonSuspicious"], ["other", "report.reasonOther"],
];

export default function ReportDialog({ eventId }: { eventId: number }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("wrong_date");
  const [detail, setDetail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const r = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event_id: eventId, reason, detail }) });
    if (r.ok) setDone(true); else setError((await r.json().catch(() => ({}))).error || t("report.fail"));
  }

  if (!open) return <button className="max-md:min-h-[40px] text-sm text-muted underline" onClick={() => setOpen(true)}>{t("report.open")}</button>;
  return (
    <div className="rounded-xl border border-line bg-zinc-900 p-4">
      <h2 className="text-sm font-bold mb-2">{t("report.title")}</h2>
      {done ? <p className="text-sm text-emerald-700">{t("report.done")}</p> : (
        <form onSubmit={submit} className="space-y-2">
          <select className="input" value={reason} onChange={e => setReason(e.target.value)}>
            {REASONS.map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}
          </select>
          <textarea className="input" rows={2} placeholder={t("report.detailPlaceholder")} value={detail} onChange={e => setDetail(e.target.value)} />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button className="btn">{t("report.send")}</button>
            <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>{t("report.cancel")}</button>
          </div>
        </form>
      )}
    </div>
  );
}
