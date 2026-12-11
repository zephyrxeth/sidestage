import * as crypto from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { uniqueSlug } from "@/lib/api";
import { wibLocalToUtc } from "@/lib/tz";

export const dynamic = "force-dynamic";

function keyMatches(given: string, expected: string): boolean {
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

/* Social scrape import: batch-insert candidate events as
   pending_review for human moderation. Dedupes on source URL and
   title+date+city. Past events are skipped. No prices, ever. */
export async function POST(req: Request) {
  const expected = process.env.LETTER_WORKER_KEY;
  if (!expected) return NextResponse.json({ error: "Worker not configured" }, { status: 503 });
  if (!keyMatches(req.headers.get("x-worker-key") || "", expected))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const b = (await req.json().catch(() => null)) as any;
  const items = Array.isArray(b?.events) ? b.events.slice(0, 50) : null;
  if (!items) return NextResponse.json({ error: "events array required" }, { status: 400 });

  const admin = db.prepare("SELECT id FROM users WHERE role='admin' ORDER BY id LIMIT 1").get() as any;
  const results: any[] = [];

  for (const it of items) {
    const title = String(it?.title || "").trim().slice(0, 140);
    const sourceUrl = String(it?.source_url || "").trim();
    const cityName = String(it?.city || "").trim();
    if (!title || !/^https?:\/\//i.test(sourceUrl) || !cityName || !it?.starts_at) {
      results.push({ title, status: "invalid" });
      continue;
    }
    let startsUtc: string;
    try { startsUtc = wibLocalToUtc(String(it.starts_at)); }
    catch { results.push({ title, status: "invalid_date" }); continue; }
    if (new Date(startsUtc).getTime() < Date.now() - 12 * 3600_000) {
      results.push({ title, status: "past" });
      continue;
    }
    const dupSource = db.prepare("SELECT event_id FROM event_sources WHERE source_url = ?").get(sourceUrl) as any;
    if (dupSource) { results.push({ title, status: "duplicate_source" }); continue; }

    let city = db.prepare("SELECT id FROM cities WHERE lower(name) = lower(?)").get(cityName) as any;
    if (!city) {
      const info = db.prepare("INSERT INTO cities (name, region) VALUES (?, ?)").run(cityName.slice(0, 80), String(it?.region || "").slice(0, 80));
      city = { id: info.lastInsertRowid };
    }
    const dup = db.prepare(
      `SELECT id FROM events WHERE lower(title)=lower(?) AND date(starts_at)=date(?) AND city_id=?
         AND status IN ('pending_review','verified','updated')`
    ).get(title, startsUtc, city.id) as any;
    if (dup) { results.push({ title, status: "duplicate" }); continue; }

    const type = ["gig", "concert", "festival"].includes(it?.type) ? it.type : "concert";
    const slug = uniqueSlug("events", title);
    const tx = db.transaction(() => {
      const info = db.prepare(
        `INSERT INTO events (title, slug, description, type, starts_at, city_id, venue_id, venue_text, poster_path, ticket_url, price_info, status, verification_status, created_by)
         VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, '', 'pending_review', 'unverified', ?)`
      ).run(title, slug, String(it?.description || "").slice(0, 2000), type, startsUtc, city.id,
            String(it?.venue_text || "").slice(0, 200),
            /^https?:\/\//i.test(it?.poster_path || "") ? it.poster_path : null,
            /^https?:\/\//i.test(it?.ticket_url || "") ? it.ticket_url : null,
            admin?.id ?? null);
      const eventId = info.lastInsertRowid as number;
      db.prepare("INSERT INTO event_sources (event_id, source_url, source_type, submitted_by) VALUES (?, ?, 'instagram', ?)")
        .run(eventId, sourceUrl, admin?.id ?? null);
      for (const [i, name] of (Array.isArray(it?.artist_names) ? it.artist_names : []).slice(0, 10).entries()) {
        const n = String(name).trim(); if (!n) continue;
        const aSlug = uniqueSlug("artists", n);
        const a = db.prepare("INSERT INTO artists (name, slug) VALUES (?, ?) ON CONFLICT(slug) DO NOTHING").run(n.slice(0, 80), aSlug);
        const artistId = (a.changes ? a.lastInsertRowid : (db.prepare("SELECT id FROM artists WHERE slug=?").get(aSlug) as any).id) as number;
        db.prepare("INSERT OR IGNORE INTO event_artists (event_id, artist_id, lineup_order) VALUES (?, ?, ?)").run(eventId, artistId, i);
      }
      return eventId;
    });
    results.push({ title, status: "inserted", event_id: tx(), slug });
  }
  return NextResponse.json({ results });
}
