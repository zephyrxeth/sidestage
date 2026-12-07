import Link from "next/link";
import { tr, type DictKey, type Locale } from "@/lib/i18n";

/** Shown instead of a members-only form when no one is logged in. `path` is where auth returns to. */
export default function LoginGate({ locale, bodyKey, path }: { locale: Locale; bodyKey: DictKey; path: string }) {
  const next = encodeURIComponent(path);
  return (
    <div className="rounded border border-line bg-zinc-900 p-8 text-center space-y-4">
      <p className="font-black text-xl">{tr(locale, "gate.title")}</p>
      <p className="text-sm text-muted">{tr(locale, bodyKey)}</p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link className="btn" href={`/login?next=${next}`}>{tr(locale, "gate.login")}</Link>
        <Link className="text-sm text-accent underline underline-offset-2" href={`/register?next=${next}`}>{tr(locale, "gate.register")}</Link>
      </div>
    </div>
  );
}
