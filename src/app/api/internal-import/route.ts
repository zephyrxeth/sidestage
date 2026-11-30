import { NextResponse } from "next/server";
import { db } from "@/db";

// TEMPORARY one-shot import route for the curated event import (2026-11-30).
// Safety: refuses to run once any pending_review events exist (one-shot lock),
// and requires a one-time key header. This file is deleted right after the import.
export const maxDuration = 60;

const IMPORT_KEY = "k7f2-import-once-9d41";

function esc(v: unknown): string {
  if (v === null || v === undefined || v === "") {
    if (v === "") return "''";
    return "NULL";
  }
  return "'" + String(v).replace(/'/g, "''") + "'";
}

export async function POST(req: Request) {
  if (req.headers.get("x-import-key") !== IMPORT_KEY) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const lock = db
    .prepare("SELECT COUNT(*) AS n FROM events WHERE status = 'pending_review'")
    .get() as { n: number };
  if (lock.n > 0) {
    return NextResponse.json(
      { error: "already imported", pending_review: lock.n },
      { status: 409 }
    );
  }

  const body = await req.json();
  const cities: { name: string; region: string }[] = body.cities || [];
  const events: any[] = body.events || [];

  const stmts: string[] = [];
  for (const c of cities) {
    stmts.push(
      `INSERT OR IGNORE INTO cities (name, region) VALUES (${esc(c.name)}, ${esc(c.region)});`
    );
  }
  for (const e of events) {
    stmts.push(
      `INSERT OR IGNORE INTO events (title, slug, description, type, starts_at, ends_at, city_id, venue_text, poster_path, ticket_url, price_info, status, verification_status, submitted_by_role) VALUES (${esc(e.title)}, ${esc(e.slug)}, ${esc(e.description || "")}, ${esc(e.type)}, ${esc(e.starts_at)}, ${e.ends_at ? esc(e.ends_at) : "NULL"}, (SELECT id FROM cities WHERE name = ${esc(e.city)}), ${esc(e.venue_text || "")}, ${esc(e.poster_path || "")}, ${esc(e.ticket_url || "")}, '', 'pending_review', 'unverified', 'community');`
    );
    for (const s of e.sources || []) {
      stmts.push(
        `INSERT INTO event_sources (event_id, source_url, source_type) SELECT id, ${esc(s.url)}, ${esc(s.platform)} FROM events WHERE slug = ${esc(e.slug)} AND NOT EXISTS (SELECT 1 FROM event_sources WHERE event_id = events.id AND source_url = ${esc(s.url)});`
      );
    }
  }

  // Execute in a few exec() calls (single round trip each).
  const CHUNK = 250;
  for (let i = 0; i < stmts.length; i += CHUNK) {
    db.exec(stmts.slice(i, i + CHUNK).join("\n"));
  }

  const after = db
    .prepare("SELECT status, COUNT(*) AS n FROM events GROUP BY status")
    .all();
  const srcCount = db.prepare("SELECT COUNT(*) AS n FROM event_sources").get() as {
    n: number;
  };
  return NextResponse.json({ ok: true, events_by_status: after, sources: srcCount.n });
}
