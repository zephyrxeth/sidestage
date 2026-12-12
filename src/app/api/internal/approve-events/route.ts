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
  if (b?.action === "ig-sources") {
    const rows = db.prepare(
      "SELECT e.id, e.slug, e.status, s.source_url FROM events e JOIN event_sources s ON s.event_id=e.id WHERE s.source_url LIKE '%instagram.com%'"
    ).all();
    return NextResponse.json({ rows });
  }
  if (b?.action === "fix-source" && b.slug && typeof b.url === "string") {
    const ev = db.prepare("SELECT id FROM events WHERE slug=?").get(String(b.slug)) as any;
    if (!ev) return NextResponse.json({ error: "not found" }, { status: 404 });
    if (b.url) db.prepare("UPDATE event_sources SET source_url=?, source_type='official' WHERE event_id=?").run(b.url, ev.id);
    else db.prepare("DELETE FROM event_sources WHERE event_id=?").run(ev.id);
    return NextResponse.json({ ok: true });
  }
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
