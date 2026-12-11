"use client";
import { useCallback, useEffect, useState } from "react";
import LoginGate from "@/components/LoginGate";
import { useLang } from "@/components/LangProvider";
import { intlLocale, type DictKey } from "@/lib/i18n";

type Letter = {
  id: string; recipient_email: string; sender_display: string | null; status: string;
  deliver_at: string; created_at: string; sent_at: string | null; version: number;
};
type Me = { display_name: string } | null;

const MAX_TEXT = 20000;
const W = 1024, H = 1280;

/** ISO (UTC) → value for <input type="datetime-local"> in the browser's timezone. */
function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
/** datetime-local value (browser local time) → UTC ISO, or null when empty/invalid. */
function localInputToISO(v: string): string | null {
  const d = new Date(v);
  return v && !Number.isNaN(d.getTime()) ? d.toISOString() : null;
}

/** Word-wrap a paragraph-aware text into lines that fit maxWidth. Very long words are hard-split. */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const out: string[] = [];
  for (const para of text.replace(/\r\n?/g, "\n").split("\n")) {
    if (!para.trim()) { out.push(""); continue; }
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) { line = candidate; continue; }
      if (line) out.push(line);
      let w = word;
      while (ctx.measureText(w).width > maxWidth) {
        let i = w.length - 1;
        while (i > 1 && ctx.measureText(w.slice(0, i)).width > maxWidth) i--;
        out.push(w.slice(0, i)); w = w.slice(i);
      }
      line = w;
    }
    out.push(line);
  }
  return out;
}

/** Render the letter onto cream paper and return JPEG base64 (no data: prefix), or null if canvas fails. */
function renderLetterJpeg(opts: { text: string; dateLine: string; signature: string | null }): string | null {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#f5efe0"; ctx.fillRect(0, 0, W, H);
    const ink = "#231d17", margin = 96, top = 150, bottom = opts.signature ? H - 190 : H - 110;

    ctx.fillStyle = "#6b5e4e"; ctx.font = "italic 26px Georgia, 'Times New Roman', serif"; ctx.textBaseline = "alphabetic";
    ctx.fillText(opts.dateLine, margin, 110);
    ctx.strokeStyle = "rgba(35,29,23,0.18)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(margin, 130); ctx.lineTo(W - margin, 130); ctx.stroke();

    // Largest font size (34 → 14px) that fits; past the minimum the text is truncated with an ellipsis.
    let size = 34, lines: string[] = [], lh = 0;
    for (; size >= 14; size -= 2) {
      ctx.font = `${size}px Georgia, 'Times New Roman', serif`;
      lh = Math.round(size * 1.55);
      lines = wrapLines(ctx, opts.text, W - margin * 2);
      if (top + lh * lines.length <= bottom) break;
    }
    if (size < 14) {
      size = 14; ctx.font = `${size}px Georgia, 'Times New Roman', serif`; lh = Math.round(size * 1.55);
      const fit = Math.max(1, Math.floor((bottom - top) / lh));
      lines = wrapLines(ctx, opts.text, W - margin * 2).slice(0, fit);
      lines[fit - 1] = `${lines[fit - 1]}…`;
    }
    ctx.fillStyle = ink;
    lines.forEach((l, i) => ctx.fillText(l, margin, top + lh * (i + 1)));

    if (opts.signature) {
      ctx.font = "italic 32px Georgia, 'Times New Roman', serif";
      ctx.textAlign = "right";
      ctx.fillText(`— ${opts.signature}`, W - margin, H - 110);
    }
    const url = canvas.toDataURL("image/jpeg", 0.85);
    return url.startsWith("data:image/jpeg;base64,") ? url.slice("data:image/jpeg;base64,".length) : null;
  } catch {
    return null;
  }
}

export default function LettersPage() {
  const { locale, t, tf } = useLang();
  const fmt = useCallback((iso: string) =>
    new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso)), [locale]);

  const [me, setMe] = useState<Me | undefined>(undefined); // undefined = loading
  const [letters, setLetters] = useState<Letter[] | null>(null);
  const [form, setForm] = useState({ recipientEmail: "", deliverAt: "", anonymous: false, text: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [resched, setResched] = useState<Record<string, string>>({});
  const [rowMsg, setRowMsg] = useState<Record<string, { ok: boolean; text: string }>>({});

  const load = useCallback(async () => {
    const r = await fetch("/api/letters", { cache: "no-store" });
    if (r.status === 401) { setMe(null); return; }
    const d = await r.json();
    setLetters(d.letters || []);
  }, []);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" }).then(r => r.json()).then(d => {
      setMe(d.user ? { display_name: d.user.display_name } : null);
      if (d.user) load();
    }).catch(() => setMe(null));
  }, [load]);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    const deliverAt = localInputToISO(form.deliverAt);
    if (!deliverAt || new Date(deliverAt).getTime() <= Date.now()) { setMsg({ ok: false, text: t("letters.pastDate") }); return; }
    setBusy(true);
    try {
      const dateLine = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "long" }).format(new Date());
      const jpegBase64 = renderLetterJpeg({ text: form.text, dateLine, signature: form.anonymous ? null : me?.display_name ?? null });
      const r = await fetch("/api/letters", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientEmail: form.recipientEmail.trim(), deliverAt, anonymous: form.anonymous,
          payload: { text: form.text, template: "cream", font: "serif" },
          ...(jpegBase64 ? { jpegBase64 } : {}),
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) { setMe(null); return; }
      if (!r.ok) { setMsg({ ok: false, text: d.error || t("common.failed") }); return; }
      setMsg({ ok: true, text: tf("letters.created", { date: fmt(d.deliverAt) }) });
      setForm({ recipientEmail: "", deliverAt: "", anonymous: form.anonymous, text: "" });
      load();
    } finally { setBusy(false); }
  }

  async function cancel(l: Letter) {
    if (!window.confirm(t("letters.cancelConfirm"))) return;
    const r = await fetch(`/api/letters/${encodeURIComponent(l.id)}`, { method: "DELETE" });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) setRowMsg(m => ({ ...m, [l.id]: { ok: false, text: d.error || t("common.failed") } }));
    load();
  }

  async function reschedule(l: Letter) {
    const deliverAt = localInputToISO(resched[l.id] ?? "");
    if (!deliverAt || new Date(deliverAt).getTime() <= Date.now()) {
      setRowMsg(m => ({ ...m, [l.id]: { ok: false, text: t("letters.pastDate") } })); return;
    }
    const r = await fetch(`/api/letters/${encodeURIComponent(l.id)}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deliverAt, version: l.version }),
    });
    const d = await r.json().catch(() => ({}));
    setRowMsg(m => ({ ...m, [l.id]: r.ok ? { ok: true, text: t("letters.saved") } : { ok: false, text: d.error || t("common.failed") } }));
    if (r.ok) setResched(s => { const n = { ...s }; delete n[l.id]; return n; });
    load();
  }

  const header = (
    <section>
      <h1 className="text-2xl font-black tracking-tight">{t("letters.title")}</h1>
      <p className="text-sm text-muted mt-1">{t("letters.intro")}</p>
    </section>
  );

  if (me === undefined) return <div className="max-w-3xl mx-auto px-4 space-y-5">{header}<p className="text-sm text-muted">{t("letters.loading")}</p></div>;
  if (me === null) return (
    <div className="max-w-3xl mx-auto px-4 space-y-5">
      {header}
      <LoginGate locale={locale} bodyKey="letters.gateBody" path="/letters" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 space-y-6">
      {header}
      <form onSubmit={submit} className="glass rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block text-sm"><span className="text-muted text-xs">{t("letters.recipient")}</span>
            <input className="input mt-1" type="email" required maxLength={254} autoComplete="email"
              value={form.recipientEmail} onChange={e => setForm(f => ({ ...f, recipientEmail: e.target.value }))} /></label>
          <label className="block text-sm"><span className="text-muted text-xs">{t("letters.deliverAt")} · {t("letters.deliverHint")}</span>
            <input className="input mt-1" type="datetime-local" required min={toLocalInput(new Date().toISOString())}
              value={form.deliverAt} onChange={e => setForm(f => ({ ...f, deliverAt: e.target.value }))} /></label>
        </div>
        <label className="block text-sm"><span className="text-muted text-xs">{t("letters.body")}</span>
          <textarea className="input mt-1 min-h-[220px] font-serif leading-relaxed" required maxLength={MAX_TEXT}
            placeholder={t("letters.bodyPlaceholder")}
            value={form.text} onChange={e => setForm(f => ({ ...f, text: e.target.value }))} /></label>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="accent-[#C2071C] h-4 w-4" checked={form.anonymous}
              onChange={e => setForm(f => ({ ...f, anonymous: e.target.checked }))} />
            {t("letters.anonymous")}
          </label>
          <span className="text-[11px] text-muted tabular-nums">{tf("letters.chars", { n: form.text.length })}</span>
        </div>
        {msg && <p role="status" className={`text-sm ${msg.ok ? "text-emerald-400" : "text-red-400"}`}>{msg.text}</p>}
        <button className="btn w-full sm:w-auto !bg-[#C2071C] hover:!bg-[#a50618]" disabled={busy}>
          {busy ? t("letters.sending") : t("letters.submit")}
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-black tracking-tight">{t("letters.yours")}</h2>
        {letters === null ? <p className="text-sm text-muted">{t("letters.loading")}</p>
          : letters.length === 0 ? <p className="text-sm text-muted">{t("letters.empty")}</p>
          : <ul className="space-y-3">
            {letters.map(l => (
              <li key={l.id} className="glass rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm truncate"><span className="text-muted">{t("letters.to")}:</span> {l.recipient_email}</p>
                    <p className="text-xs text-muted mt-0.5">
                      {l.sent_at ? `${t("letters.sentOn")}: ${fmt(l.sent_at)}` : `${t("letters.deliverOn")}: ${fmt(l.deliver_at)}`}
                    </p>
                  </div>
                  <span className={`text-[11px] font-bold uppercase tracking-wider rounded-full px-2.5 py-1 border ${
                    l.status === "sent" ? "border-emerald-500/40 text-emerald-400"
                    : l.status === "failed" ? "border-red-500/50 text-red-400"
                    : l.status === "cancelled" ? "border-white/15 text-muted"
                    : "border-[#C2071C]/60 text-red-300"}`}>
                    {t(`letters.status.${l.status}` as DictKey)}
                  </span>
                </div>
                {l.status === "scheduled" && (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input aria-label={t("letters.reschedule")} className="input sm:flex-1" type="datetime-local"
                      value={resched[l.id] ?? toLocalInput(l.deliver_at)}
                      onChange={e => setResched(s => ({ ...s, [l.id]: e.target.value }))} />
                    <div className="flex gap-2">
                      <button type="button" className="btn-ghost flex-1 sm:flex-none" disabled={!resched[l.id]} onClick={() => reschedule(l)}>{t("letters.save")}</button>
                      <button type="button" className="btn-ghost flex-1 sm:flex-none" onClick={() => cancel(l)}>{t("letters.cancel")}</button>
                    </div>
                  </div>
                )}
                {rowMsg[l.id] && <p className={`text-xs ${rowMsg[l.id].ok ? "text-emerald-400" : "text-red-400"}`}>{rowMsg[l.id].text}</p>}
              </li>
            ))}
          </ul>}
      </section>
    </div>
  );
}
