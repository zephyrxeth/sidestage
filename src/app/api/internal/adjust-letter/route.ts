import * as crypto from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { encryptJpeg } from "@/lib/letters";

export const dynamic = "force-dynamic";

/** Constant-time compare on SHA-256 digests, so differing lengths don't short-circuit. */
function keyMatches(given: string, expected: string): boolean {
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

// Ops tool for owner-requested adjustments to a scheduled letter (e.g. the
// sender asks to move the delivery moment or correct the written date on
// the rendered picture). Same worker-key auth as deliver-letters.
// Actions:
//   { action: "inspect", email }            -> scheduled letters' metadata
//   { action: "export", id }                -> encrypted payload + jpeg rows
//   { action: "replace-jpeg", id, jpegBase64 } -> re-encrypt + store picture
//   { action: "metadata", id, deliverAt?, createdAt? } -> move timestamps
// Contents are never decrypted or returned in plaintext here; export moves
// ciphertext only, for a blind re-render by ops at the sender's request.
export async function POST(req: Request) {
  const expected = process.env.LETTER_WORKER_KEY;
  if (!expected) return NextResponse.json({ error: "Letter worker not configured" }, { status: 503 });
  if (!keyMatches(req.headers.get("x-worker-key") || "", expected))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return NextResponse.json({ error: "JSON body required" }, { status: 400 });
  const action = String(b.action || "");
  const ts = new Date().toISOString();

  if (action === "inspect") {
    const email = typeof b.email === "string" ? b.email.trim() : "";
    if (!email) return NextResponse.json({ error: "email required" }, { status: 400 });
    const rows = db.prepare(
      `SELECT l.id, l.status, l.created_at, l.deliver_at, l.version,
              (p.jpeg_enc IS NOT NULL) AS has_jpeg
       FROM letters l JOIN users u ON u.id = l.sender_id
       LEFT JOIN letter_payloads p ON p.letter_id = l.id
       WHERE lower(u.email) = lower(?) AND l.status = 'scheduled'
       ORDER BY l.created_at DESC LIMIT 10`
    ).all(email);
    const grants = db.prepare(
      "SELECT one_month_grant, grant_deliver_date, custom_date_grant FROM users WHERE lower(email) = lower(?)"
    ).get(email);
    return NextResponse.json({ letters: rows, grants: grants ?? null });
  }

  const id = typeof b.id === "string" ? b.id : "";
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const letter = db.prepare("SELECT id, status, created_at, deliver_at FROM letters WHERE id = ?").get(id) as
    { id: string; status: string; created_at: string; deliver_at: string } | undefined;
  if (!letter) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (letter.status !== "scheduled")
    return NextResponse.json({ error: "Only scheduled letters can be adjusted" }, { status: 409 });

  if (action === "export") {
    const row = db.prepare("SELECT payload_enc, payload_iv, jpeg_enc, jpeg_iv FROM letter_payloads WHERE letter_id = ?").get(id);
    if (!row) return NextResponse.json({ error: "payload missing" }, { status: 404 });
    db.prepare("INSERT INTO letter_audit (letter_id, actor, action, at) VALUES (?, 'worker', 'exported_ciphertext_ops', ?)").run(id, ts);
    return NextResponse.json({ letter, payload: row });
  }

  if (action === "replace-jpeg") {
    const jpeg = typeof b.jpegBase64 === "string" ? b.jpegBase64 : "";
    const buf = Buffer.from(jpeg, "base64");
    if (buf.length < 3 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff || buf.length > 2.5 * 1024 * 1024)
      return NextResponse.json({ error: "Invalid JPEG data" }, { status: 400 });
    const j = encryptJpeg(jpeg);
    db.prepare("UPDATE letter_payloads SET jpeg_enc = ?, jpeg_iv = ? WHERE letter_id = ?").run(j.enc, j.iv, id);
    db.prepare("INSERT INTO letter_audit (letter_id, actor, action, at) VALUES (?, 'worker', 'jpeg_replaced_ops', ?)").run(id, ts);
    return NextResponse.json({ replaced: id, bytes: buf.length });
  }

  if (action === "metadata") {
    const sets: string[] = [];
    const args: unknown[] = [];
    for (const [field, col] of [["deliverAt", "deliver_at"], ["createdAt", "created_at"]] as const) {
      if (b[field] !== undefined) {
        const d = new Date(String(b[field]));
        if (Number.isNaN(d.getTime())) return NextResponse.json({ error: `Invalid ${field}` }, { status: 400 });
        sets.push(`${col} = ?`); args.push(d.toISOString());
      }
    }
    if (!sets.length) return NextResponse.json({ error: "nothing to change" }, { status: 400 });
    db.prepare(`UPDATE letters SET ${sets.join(", ")}, version = version + 1, updated_at = ? WHERE id = ? AND status = 'scheduled'`)
      .run(...args, ts, id);
    db.prepare("INSERT INTO letter_audit (letter_id, actor, action, at) VALUES (?, 'worker', 'metadata_adjusted_ops', ?)").run(id, ts);
    const after = db.prepare("SELECT id, status, created_at, deliver_at FROM letters WHERE id = ?").get(id);
    return NextResponse.json({ letter: after });
  }

  if (action === "clone") {
    const recipient = typeof b.recipientEmail === "string" ? b.recipientEmail.trim() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient))
      return NextResponse.json({ error: "recipientEmail required" }, { status: 400 });
    const src = db.prepare("SELECT sender_id, sender_display, deliver_at, created_at FROM letters WHERE id = ?").get(id) as
      { sender_id: number; sender_display: string | null; deliver_at: string; created_at: string };
    const payload = db.prepare("SELECT payload_enc, payload_iv, jpeg_enc, jpeg_iv FROM letter_payloads WHERE letter_id = ?").get(id) as
      { payload_enc: string; payload_iv: string; jpeg_enc: string | null; jpeg_iv: string | null } | undefined;
    if (!payload) return NextResponse.json({ error: "payload missing" }, { status: 404 });
    const newId = crypto.randomUUID();
    db.exec("BEGIN IMMEDIATE");
    try {
      db.prepare(`INSERT INTO letters (id, sender_id, recipient_email, sender_display, status, deliver_at, created_at, updated_at)
                  VALUES (?, ?, ?, ?, 'scheduled', ?, ?, ?)`)
        .run(newId, src.sender_id, recipient, src.sender_display, src.deliver_at, src.created_at, ts);
      db.prepare("INSERT INTO letter_payloads (letter_id, payload_enc, payload_iv, jpeg_enc, jpeg_iv) VALUES (?, ?, ?, ?, ?)")
        .run(newId, payload.payload_enc, payload.payload_iv, payload.jpeg_enc, payload.jpeg_iv);
      db.prepare("INSERT INTO letter_audit (letter_id, actor, action, at) VALUES (?, 'worker', 'cloned_ops', ?)").run(newId, ts);
      db.exec("COMMIT");
    } catch (e) { db.exec("ROLLBACK"); throw e; }
    return NextResponse.json({ cloned: newId, deliver_at: src.deliver_at, created_at: src.created_at });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
