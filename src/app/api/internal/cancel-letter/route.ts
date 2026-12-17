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

// Ops tool: cancel one scheduled letter by id (e.g. a test letter created
// with a bad render whose sender session is gone). Same worker-key auth as
// deliver-letters. Only 'scheduled' letters can be cancelled; contents are
// never read or returned.
export async function POST(req: Request) {
  const expected = process.env.LETTER_WORKER_KEY;
  if (!expected) return NextResponse.json({ error: "Letter worker not configured" }, { status: 503 });
  if (!keyMatches(req.headers.get("x-worker-key") || "", expected))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const b = (await req.json().catch(() => null)) as { id?: unknown } | null;
  const id = typeof b?.id === "string" ? b.id : "";
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const ts = new Date().toISOString();
  const r = db.prepare(
    "UPDATE letters SET status = 'cancelled', version = version + 1, updated_at = ? WHERE id = ? AND status = 'scheduled'"
  ).run(ts, id);
  if (r.changes !== 1)
    return NextResponse.json({ error: "Not found or not scheduled" }, { status: 404 });
  db.prepare("INSERT INTO letter_audit (letter_id, actor, action, at) VALUES (?, 'worker', 'cancelled_ops', ?)")
    .run(id, ts);
  return NextResponse.json({ cancelled: id });
}
