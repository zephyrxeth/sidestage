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

// Ops tool: give one account the one-time 1-month letter option. The chip
// shows only while users.one_month_grant = 1; sealing a 1-month letter (or
// rescheduling into that window) spends it and the option disappears.
// Same worker-key auth as deliver-letters. Body: { email }.
export async function POST(req: Request) {
  const expected = process.env.LETTER_WORKER_KEY;
  if (!expected) return NextResponse.json({ error: "Letter worker not configured" }, { status: 503 });
  if (!keyMatches(req.headers.get("x-worker-key") || "", expected))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const b = (await req.json().catch(() => null)) as { email?: unknown } | null;
  const email = typeof b?.email === "string" ? b.email.trim() : "";
  if (!email) return NextResponse.json({ error: "email required" }, { status: 400 });

  const r = db.prepare("UPDATE users SET one_month_grant = 1 WHERE lower(email) = lower(?)").run(email);
  if (r.changes !== 1)
    return NextResponse.json({ error: "No account with that email" }, { status: 404 });
  return NextResponse.json({ granted: email });
}
