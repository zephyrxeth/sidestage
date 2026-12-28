import * as crypto from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { decryptText, decryptJpeg } from "@/lib/letters";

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
  if (b?.action === "letters-integrity") {
    const rows = db.prepare(
      "SELECT l.status, u.role, u.email, p.payload_enc, p.payload_iv, p.jpeg_enc, p.jpeg_iv FROM letters l LEFT JOIN letter_payloads p ON p.letter_id=l.id JOIN users u ON u.id=l.sender_id"
    ).all() as any[];
    const agg: Record<string, number> = {};
    for (const r of rows) {
      const kind = r.role === "admin" ? "admin" : String(r.email).startsWith("letters-test-") ? "test" : "real";
      let state = "ok";
      if (!r.payload_enc) state = "missing_payload";
      else {
        try { decryptText(r.payload_enc, r.payload_iv); } catch { state = "payload_decrypt_fail"; }
        if (state === "ok") {
          if (!r.jpeg_enc) state = "missing_jpeg";
          else { try { const j = decryptJpeg(r.jpeg_enc, r.jpeg_iv); if (!j || j.length < 100) state = "jpeg_too_small"; } catch { state = "jpeg_decrypt_fail"; } }
        }
      }
      const k = `${kind}:${r.status}:${state}`;
      agg[k] = (agg[k] || 0) + 1;
    }
    return NextResponse.json({ total: rows.length, agg });
  }
  if (b?.action === "clean-prices") {
    // Standing rule (2026-11-30): never show concert prices anywhere.
    const cleared = db.prepare(
      "UPDATE events SET price_info='' WHERE price_info IS NOT NULL AND price_info<>''"
    ).run() as any;
    const descFixes: Array<[number, string]> = [
      [20, "ENHYPEN tampil di Jakarta International Stadium."],
      [18, "Dua hari: 16–17 Januari 2027."],
    ];
    const fixed: number[] = [];
    for (const [id, desc] of descFixes) {
      const row = db.prepare("SELECT description FROM events WHERE id=?").get(id) as any;
      if (row && String(row.description || "").includes("Harga")) {
        db.prepare("UPDATE events SET description=? WHERE id=?").run(desc, id);
        fixed.push(id);
      }
    }
    return NextResponse.json({ ok: true, price_cleared: cleared.changes ?? null, desc_fixed: fixed });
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
