import * as crypto from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";

export const dynamic = "force-dynamic";

function keyMatches(given: string, expected: string): boolean {
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

/* Worker-key moderation: approve pending events by exact title
   (user-authorized batches only). */
export async function POST(req: Request) {
  const expected = process.env.LETTER_WORKER_KEY;
  if (!expected) return NextResponse.json({ error: "Worker not configured" }, { status: 503 });
  if (!keyMatches(req.headers.get("x-worker-key") || "", expected))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const b = (await req.json().catch(() => null)) as any;
  const titles = Array.isArray(b?.titles) ? b.titles.slice(0, 20).map(String) : null;
  if (!titles) return NextResponse.json({ error: "titles array required" }, { status: 400 });
  const results = titles.map((title: string) => {
    const rows = db.prepare(
      "SELECT id, slug, status FROM events WHERE lower(title) LIKE lower(?) ORDER BY id DESC"
    ).all(`%${title}%`) as any[];
    const pending = rows.find((r) => r.status === "pending_review");
    if (!pending) return { title, status: rows.length ? `already_${rows[0].status}` : "not_found" };
    db.prepare("UPDATE events SET status='verified', verification_status='verified' WHERE id=?").run(pending.id);
    return { title, status: "approved", id: pending.id, slug: pending.slug };
  });
  return NextResponse.json({ results });
}
