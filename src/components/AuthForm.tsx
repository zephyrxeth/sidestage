"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "./LangProvider";

/** Only same-site paths are followed after auth ("/x", never "//host" or "/\host"). */
function safeNext(p?: string): string | undefined {
  return p && p.startsWith("/") && !p.startsWith("//") && !p.startsWith("/\\") ? p : undefined;
}

export default function AuthForm({ mode, nextPath }: { mode: "login" | "register"; nextPath?: string }) {
  const { t } = useLang();
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [name, setName] = useState("");
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [fieldErr, setFieldErr] = useState<{ email?: string; pw?: string }>({});
  const router = useRouter();
  const next = safeNext(nextPath);
  const nextQuery = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(""); setFieldErr({});
    const errs: typeof fieldErr = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errs.email = t("auth.badEmail");
    if (mode === "register" && pw.length < 8) errs.pw = t("auth.shortPassword");
    if (Object.keys(errs).length) { setFieldErr(errs); return; }
    setBusy(true);
    try {
      const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(mode === "login" ? { email, password: pw } : { display_name: name, email, password: pw }) });
      const d = await r.json();
      if (r.ok) { router.push(next || "/"); router.refresh(); }
      else setMsg(d.error || t("common.failed"));
    } finally { setBusy(false); }
  }

  return (
    <div className="max-w-sm mx-auto space-y-4">
      <h1 className="text-2xl font-black tracking-tight">{mode === "login" ? t("auth.loginTitle") : t("auth.registerTitle")}</h1>
      <p className="text-sm text-muted">{t("auth.intro")}</p>
      <form onSubmit={submit} className="rounded-xl border border-line bg-zinc-900 p-4 space-y-3">
        {mode === "register" && (
          <label className="block text-sm"><span className="text-muted text-xs">{t("auth.name")}</span>
            <input autoComplete="name" className="input mt-1" value={name} onChange={e => setName(e.target.value)} required maxLength={60} /></label>
        )}
        <label className="block text-sm"><span className="text-muted text-xs">{t("auth.email")}</span>
          <input autoComplete="email" className={`input mt-1 ${fieldErr.email ? "!border-red-500" : ""}`} type="email" value={email} onChange={e => setEmail(e.target.value)} required aria-invalid={!!fieldErr.email} />
          {fieldErr.email && <span className="text-xs text-red-500 mt-1 block">{fieldErr.email}</span>}</label>
        <label className="block text-sm"><span className="text-muted text-xs">{t("auth.password")} {mode === "register" && t("auth.passwordHint")}</span>
          <span className="relative block">
            <input autoComplete={mode === "login" ? "current-password" : "new-password"} className={`input mt-1 pr-12 ${fieldErr.pw ? "!border-red-500" : ""}`} type={showPw ? "text" : "password"} value={pw} onChange={e => setPw(e.target.value)} required minLength={mode === "register" ? 8 : 1} aria-invalid={!!fieldErr.pw} />
            <button type="button" onClick={() => setShowPw(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 max-md:min-h-[40px] text-xs font-bold uppercase text-muted hover:text-red-400" aria-label={showPw ? t("auth.hideAria") : t("auth.showAria")}>{showPw ? t("auth.hide") : t("auth.show")}</button>
          </span>
          {fieldErr.pw && <span className="text-xs text-red-500 mt-1 block">{fieldErr.pw}</span>}</label>
        {msg && <p className="text-sm text-red-600">{msg}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "…" : mode === "login" ? t("auth.loginTitle") : t("auth.registerTitle")}</button>
      </form>
      <p className="text-sm text-muted text-center">
        {mode === "login"
          ? <>{t("auth.noAccount")} <a className="max-md:inline-flex max-md:items-center max-md:min-h-[40px] text-accent underline" href={`/register${nextQuery}`}>{t("auth.signUpLink")}</a></>
          : <>{t("auth.haveAccount")} <a className="max-md:inline-flex max-md:items-center max-md:min-h-[40px] text-accent underline" href={`/login${nextQuery}`}>{t("auth.logInLink")}</a></>}
      </p>
    </div>
  );
}
