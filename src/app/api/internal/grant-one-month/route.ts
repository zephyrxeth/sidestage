import * as crypto from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";

export const dynamic = "force-dynamic";

/** Constant-time compare on SHA-256 digests, so differing lengths don't short-circuit. */
function keyMatches(given: string, expected: string): boolean {
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

// Ops tool: give one account a one-time short-wait letter option. The chip
// shows only while the grant is held; sealing that letter (or rescheduling
// into the window) spends it and the option disappears. Same worker-key
// auth as deliver-letters. Body: { email } for the 1-month option,
// { email, date: "YYYY-MM-DD" } for one letter landing that exact morning,
// or { email, custom: true } for one letter with a freely chosen date.
export async function POST(req: Request) {
  const expected = process.env.LETTER_WORKER_KEY;
  if (!expected) return NextResponse.json({ error: "Letter worker not configured" }, { status: 503 });
  if (!keyMatches(req.headers.get("x-worker-key") || "", expected))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const b = (await req.json().catch(() => null)) as { email?: unknown; date?: unknown; custom?: unknown } | null;
  const email = typeof b?.email === "string" ? b.email.trim() : "";
  if (!email) return NextResponse.json({ error: "email required" }, { status: 400 });
  const date = typeof b?.date === "string" ? b.date.trim() : "";
  if (date && !/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(date))
    return NextResponse.json({ error: "date must be YYYY-MM-DD or YYYY-MM-DDTHH:MM" }, { status: 400 });
  if (date && new Date(`${date.slice(0, 10)}T${date.slice(11) || "09:00"}:00+07:00`).getTime() <= Date.now())
    return NextResponse.json({ error: "date must be in the future" }, { status: 400 });

  const custom = b?.custom === true;
  const r = date
    ? db.prepare("UPDATE users SET grant_deliver_date = ? WHERE lower(email) = lower(?)").run(date, email)
    : custom
    ? db.prepare("UPDATE users SET custom_date_grant = 1 WHERE lower(email) = lower(?)").run(email)
    : db.prepare("UPDATE users SET one_month_grant = 1 WHERE lower(email) = lower(?)").run(email);
  if (r.changes !== 1)
    return NextResponse.json({ error: "No account with that email" }, { status: 404 });
  return NextResponse.json(date ? { granted: email, date } : custom ? { granted: email, custom: true } : { granted: email });
}
