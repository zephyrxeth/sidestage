import * as crypto from "crypto";
import { db } from "@/db";
import { NextResponse } from "next/server";
import { getSecret, type SessionUser } from "@/lib/auth";
import { apiError } from "@/lib/api";

/**
 * Letter Capsule: a letter written now, stored encrypted, emailed at deliver_at.
 *
 * Security notes
 * - Content (text + rendered JPEG) is only ever stored AES-256-GCM encrypted in letter_payloads.
 *   The key is derived from SIDESTAGE_SECRET via HKDF; rotating that secret makes stored letters unreadable.
 * - Nothing in this module returns decrypted content to an HTTP caller. Only deliverLetter() decrypts,
 *   and only to hand the content to the mail provider.
 * - Owner checks are done in SQL (WHERE sender_id = ?), so "not yours" and "does not exist" look identical.
 */

// ── errors ──────────────────────────────────────────────────────────────────

export class LetterError extends Error {
  status: number;
  constructor(msg: string, status = 400) { super(msg); this.status = status; }
}

/** JSON error response for letter routes: LetterError → its status, AuthError → 401/403, else 500. */
export function letterApiError(e: unknown) {
  if (e instanceof LetterError) return NextResponse.json({ error: e.message }, { status: e.status });
  return apiError(e);
}

// ── crypto ──────────────────────────────────────────────────────────────────

let cachedKey: { secret: string; key: Buffer } | null = null;
function letterKey(): Buffer {
  const secret = getSecret();
  if (cachedKey?.secret === secret) return cachedKey.key;
  const key = Buffer.from(crypto.hkdfSync("sha256", secret, "sidestage", "letter-capsule-v1", 32));
  cachedKey = { secret, key };
  return key;
}

/** AES-256-GCM. `enc` = base64(ciphertext || 16-byte auth tag), `iv` = base64(12-byte nonce). */
export function encryptText(plain: string): { enc: string; iv: string } {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", letterKey(), iv);
  const ct = Buffer.concat([cipher.update(plain, "utf8"), cipher.final(), cipher.getAuthTag()]);
  return { enc: ct.toString("base64"), iv: iv.toString("base64") };
}

export function decryptText(enc: string, iv: string): string {
  const buf = Buffer.from(enc, "base64");
  if (buf.length < 16) throw new Error("ciphertext too short");
  const decipher = crypto.createDecipheriv("aes-256-gcm", letterKey(), Buffer.from(iv, "base64"));
  decipher.setAuthTag(buf.subarray(buf.length - 16));
  return Buffer.concat([decipher.update(buf.subarray(0, buf.length - 16)), decipher.final()]).toString("utf8");
}

/** The JPEG is kept as its base64 string, so the same text cipher applies. */
export const encryptJpeg = (jpegBase64: string) => encryptText(jpegBase64);
export const decryptJpeg = (enc: string, iv: string) => decryptText(enc, iv);

// ── validation ──────────────────────────────────────────────────────────────

export type LetterPayload = { text: string; template?: string; font?: string };

const MAX_TEXT = 20000;
const MAX_JPEG_BYTES = 2.5 * 1024 * 1024;
const MAX_ATTEMPTS = 5;
const now = () => new Date().toISOString();

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
function cleanEmail(v: unknown): string {
  const e = String(v ?? "").trim();
  if (e.length > 254 || !EMAIL_RE.test(e)) throw new LetterError("Invalid recipient email");
  return e;
}

// Shortest standard wait is 6 months. A one-time grant (users.one_month_grant,
// set by ops for a specific account) allows a single ~1-month letter instead;
// using it consumes the grant, so the option disappears after one letter.
const DAY_MS = 86400_000;
const STANDARD_MIN_MS = 150 * DAY_MS; // safely below the 6-month preset
const ONE_MONTH_MIN_MS = 20 * DAY_MS;
const ONE_MONTH_MAX_MS = 45 * DAY_MS;

/** True when this delivery wait needs the one-time 1-month grant. Throws for waits no option offers. */
function needsOneMonthGrant(deliverAtISO: string): boolean {
  const wait = new Date(deliverAtISO).getTime() - Date.now();
  if (wait >= STANDARD_MIN_MS) return false;
  if (wait < ONE_MONTH_MIN_MS || wait > ONE_MONTH_MAX_MS)
    throw new LetterError("That wait isn't offered — the shortest is 6 months");
  return true;
}

/** Atomically spend the grant; false when the account doesn't hold one. Call inside tx(). */
function consumeOneMonthGrant(userId: number): boolean {
  return db.prepare("UPDATE users SET one_month_grant = 0 WHERE id = ? AND one_month_grant = 1")
    .run(userId).changes === 1;
}

// Exact-date variant: ops can grant one letter landing on a specific
// morning (users.grant_deliver_date, YYYY-MM-DD in WIB). Using it clears
// the grant; the chip disappears after that one letter.
function heldGrantDate(userId: number): string | null {
  const r = db.prepare("SELECT grant_deliver_date FROM users WHERE id = ?").get(userId) as
    { grant_deliver_date: string | null } | undefined;
  return r?.grant_deliver_date ?? null;
}
function grantDateMatches(grantDate: string, deliverAtISO: string): boolean {
  const start = new Date(`${grantDate.slice(0, 10)}T00:00:00+07:00`).getTime();
  const t = new Date(deliverAtISO).getTime();
  return t >= start && t < start + DAY_MS;
}
function consumeGrantDate(userId: number, grantDate: string): boolean {
  return db.prepare("UPDATE users SET grant_deliver_date = NULL, one_month_grant = 0 WHERE id = ? AND grant_deliver_date = ?")
    .run(userId, grantDate).changes === 1;
}

/**
 * Decide how a short wait is paid for: 'grant-date' | 'one-month' | null
 * (standard wait, no grant needed). Throws for waits no option offers.
 * Consumption itself happens inside the caller's transaction.
 */
function shortWaitMode(userId: number, deliverAtISO: string): "grant-date" | "one-month" | "custom-date" | null {
  const wait = new Date(deliverAtISO).getTime() - Date.now();
  if (wait >= STANDARD_MIN_MS) return null;
  const grantDate = heldGrantDate(userId);
  if (grantDate && grantDateMatches(grantDate, deliverAtISO)) return "grant-date";
  if (heldCustomGrant(userId)) return "custom-date";
  if (needsOneMonthGrant(deliverAtISO)) return "one-month";
  return null;
}
function spendShortWait(userId: number, mode: "grant-date" | "one-month" | "custom-date" | null): boolean {
  if (!mode) return true;
  if (mode === "one-month") return consumeOneMonthGrant(userId);
  if (mode === "custom-date")
    return db.prepare("UPDATE users SET custom_date_grant = 0 WHERE id = ? AND custom_date_grant = 1")
      .run(userId).changes === 1;
  const grantDate = heldGrantDate(userId);
  return !!grantDate && consumeGrantDate(userId, grantDate);
}
function heldCustomGrant(userId: number): boolean {
  const r = db.prepare("SELECT custom_date_grant FROM users WHERE id = ?").get(userId) as
    { custom_date_grant: number } | undefined;
  return r?.custom_date_grant === 1;
}

function cleanDeliverAt(v: unknown): string {
  const d = new Date(String(v ?? ""));
  if (!v || Number.isNaN(d.getTime())) throw new LetterError("Invalid delivery date");
  if (d.getTime() <= Date.now()) throw new LetterError("Delivery date must be in the future");
  if (d.getTime() > Date.now() + 50 * 365 * 86400_000) throw new LetterError("Delivery date is too far in the future");
  return d.toISOString();
}

function cleanPayload(v: unknown): LetterPayload {
  const p = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const text = typeof p.text === "string" ? p.text : "";
  if (!text.trim()) throw new LetterError("Letter text is required");
  if (text.length > MAX_TEXT) throw new LetterError(`Letter text is limited to ${MAX_TEXT} characters`);
  const short = (x: unknown) => (typeof x === "string" ? x.slice(0, 40) : undefined);
  return { text, template: short(p.template), font: short(p.font) };
}

/** Accepts raw base64 or a data:image/jpeg;base64,… URL. Returns plain base64 of a real JPEG. */
function cleanJpeg(v: unknown): string {
  let s = String(v ?? "").trim();
  const m = s.match(/^data:image\/jpe?g;base64,(.*)$/s);
  if (m) s = m[1];
  s = s.replace(/\s+/g, "");
  if (!s || s.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(s)) throw new LetterError("Invalid JPEG data");
  const buf = Buffer.from(s, "base64");
  if (buf.length > MAX_JPEG_BYTES) throw new LetterError("Letter image is too large (max 2.5 MB)");
  if (buf.length < 3 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) throw new LetterError("Letter image must be a JPEG");
  return s;
}

// ── db helpers ──────────────────────────────────────────────────────────────

function tx<T>(fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const out = fn();
    db.exec("COMMIT");
    return out;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

function audit(letterId: string | null, actor: string, action: string) {
  db.prepare("INSERT INTO letter_audit (letter_id, actor, action, at) VALUES (?, ?, ?, ?)").run(letterId, actor, action, now());
}

export type LetterMeta = {
  id: string; recipient_email: string; sender_display: string | null; status: string;
  deliver_at: string; created_at: string; sent_at: string | null; version: number;
};
const META_COLS = "id, recipient_email, sender_display, status, deliver_at, created_at, sent_at, version";

export type LetterRow = LetterMeta & { sender_id: number; attempts: number; next_attempt_at: string | null };

// ── sender API ──────────────────────────────────────────────────────────────

/** Letters created by this sender since 00:00 UTC today (for the 20/day limit). */
export function lettersCreatedToday(senderId: number): number {
  const startOfDay = new Date(); startOfDay.setUTCHours(0, 0, 0, 0);
  return (db.prepare("SELECT COUNT(*) n FROM letters WHERE sender_id = ? AND created_at >= ?")
    .get(senderId, startOfDay.toISOString()) as { n: number }).n;
}

export function createLetter(
  sender: SessionUser,
  input: { recipientEmail: unknown; deliverAtISO: unknown; anonymous: unknown; payload: unknown; jpegBase64?: unknown; customDate?: unknown },
): { id: string; status: string; deliverAt: string } {
  const recipient = cleanEmail(input.recipientEmail);
  const deliverAt = cleanDeliverAt(input.deliverAtISO);
  const payload = cleanPayload(input.payload);
  const jpeg = input.jpegBase64 ? cleanJpeg(input.jpegBase64) : null;
  const senderDisplay = input.anonymous === true ? null : sender.display_name;

  const shortWait = input.customDate === true
    ? (heldCustomGrant(sender.id) ? "custom-date" as const : (() => { throw new LetterError("Custom dates aren't switched on for this account"); })())
    : shortWaitMode(sender.id, deliverAt);
  const id = crypto.randomUUID();
  const p = encryptText(JSON.stringify(payload));
  const j = jpeg ? encryptJpeg(jpeg) : null;
  const ts = now();
  tx(() => {
    if (!spendShortWait(sender.id, shortWait))
      throw new LetterError("That wait isn't offered — the shortest is 6 months");
    db.prepare(`INSERT INTO letters (id, sender_id, recipient_email, sender_display, status, deliver_at, created_at, updated_at)
                VALUES (?, ?, ?, ?, 'scheduled', ?, ?, ?)`).run(id, sender.id, recipient, senderDisplay, deliverAt, ts, ts);
    db.prepare("INSERT INTO letter_payloads (letter_id, payload_enc, payload_iv, jpeg_enc, jpeg_iv) VALUES (?, ?, ?, ?, ?)")
      .run(id, p.enc, p.iv, j?.enc ?? null, j?.iv ?? null);
    audit(id, `user:${sender.id}`, shortWait ? `created_${shortWait}_grant` : "created");
  });
  return { id, status: "scheduled", deliverAt };
}

/** Metadata only. Never selects letter_payloads. */
export function listLetters(senderId: number): LetterMeta[] {
  return db.prepare(`SELECT ${META_COLS} FROM letters WHERE sender_id = ? ORDER BY created_at DESC, id DESC`)
    .all(senderId) as LetterMeta[];
}

export function updateLetter(
  sender: SessionUser,
  id: string,
  input: { recipientEmail?: unknown; deliverAtISO?: unknown; anonymous?: unknown; payload?: unknown; jpegBase64?: unknown; version: unknown },
): LetterMeta {
  const version = Number(input.version);
  if (!Number.isInteger(version) || version < 1) throw new LetterError("version is required");

  const sets: string[] = [];
  const args: unknown[] = [];
  let newDeliverAt: string | null = null;
  if (input.recipientEmail !== undefined) { sets.push("recipient_email = ?"); args.push(cleanEmail(input.recipientEmail)); }
  if (input.deliverAtISO !== undefined) {
    newDeliverAt = cleanDeliverAt(input.deliverAtISO);
    sets.push("deliver_at = ?", "next_attempt_at = NULL");
    args.push(newDeliverAt);
  }
  if (input.anonymous !== undefined) { sets.push("sender_display = ?"); args.push(input.anonymous === true ? null : sender.display_name); }
  const payload = input.payload !== undefined ? encryptText(JSON.stringify(cleanPayload(input.payload))) : null;
  const jpeg = input.jpegBase64 !== undefined
    ? (input.jpegBase64 ? encryptJpeg(cleanJpeg(input.jpegBase64)) : { enc: null, iv: null })
    : null;

  return tx(() => {
    const cur = db.prepare("SELECT status, version, deliver_at, created_at FROM letters WHERE id = ? AND sender_id = ?").get(id, sender.id) as
      { status: string; version: number; deliver_at: string; created_at: string } | undefined;
    if (!cur) throw new LetterError("Not found", 404);
    if (cur.status !== "scheduled") throw new LetterError("This letter can no longer be changed", 409);
    if (cur.version !== version) throw new LetterError("This letter was changed elsewhere. Reload and try again.", 409);
    if (newDeliverAt) {
      const alreadyShort = new Date(cur.deliver_at).getTime() - new Date(cur.created_at).getTime() < STANDARD_MIN_MS;
      if (!alreadyShort && !spendShortWait(sender.id, shortWaitMode(sender.id, newDeliverAt)))
        throw new LetterError("That wait isn't offered — the shortest is 6 months");
    }

    const r = db.prepare(`UPDATE letters SET ${[...sets, "version = version + 1", "updated_at = ?"].join(", ")}
                          WHERE id = ? AND sender_id = ? AND status = 'scheduled' AND version = ?`)
      .run(...args, now(), id, sender.id, version);
    if (r.changes !== 1) throw new LetterError("This letter was changed elsewhere. Reload and try again.", 409);
    if (payload) db.prepare("UPDATE letter_payloads SET payload_enc = ?, payload_iv = ? WHERE letter_id = ?").run(payload.enc, payload.iv, id);
    if (jpeg) db.prepare("UPDATE letter_payloads SET jpeg_enc = ?, jpeg_iv = ? WHERE letter_id = ?").run(jpeg.enc, jpeg.iv, id);
    audit(id, `user:${sender.id}`, "updated");
    return db.prepare(`SELECT ${META_COLS} FROM letters WHERE id = ?`).get(id) as LetterMeta;
  });
}

export function cancelLetter(senderId: number, id: string): LetterMeta {
  return tx(() => {
    const cur = db.prepare("SELECT status FROM letters WHERE id = ? AND sender_id = ?").get(id, senderId) as { status: string } | undefined;
    if (!cur) throw new LetterError("Not found", 404);
    const r = db.prepare(`UPDATE letters SET status = 'cancelled', version = version + 1, updated_at = ?
                          WHERE id = ? AND sender_id = ? AND status = 'scheduled'`).run(now(), id, senderId);
    if (r.changes !== 1) throw new LetterError("Only scheduled letters can be cancelled", 409);
    audit(id, `user:${senderId}`, "cancelled");
    return db.prepare(`SELECT ${META_COLS} FROM letters WHERE id = ?`).get(id) as LetterMeta;
  });
}

// ── worker ──────────────────────────────────────────────────────────────────

/** Atomically move due letters scheduled → processing. Only rows this call flipped are returned. */
export function claimDueLetters(limit = 10): LetterRow[] {
  const ts = now();
  // Recover letters stuck in 'processing' (function died mid-delivery): back to scheduled after 15 min.
  const staleBefore = new Date(Date.now() - 15 * 60_000).toISOString();
  db.prepare("UPDATE letters SET status = 'scheduled', updated_at = ? WHERE status = 'processing' AND updated_at <= ?")
    .run(ts, staleBefore);
  const due = db.prepare(`SELECT id FROM letters
                          WHERE status = 'scheduled' AND deliver_at <= ? AND (next_attempt_at IS NULL OR next_attempt_at <= ?)
                          ORDER BY deliver_at ASC LIMIT ?`).all(ts, ts, Math.max(1, Math.min(100, limit))) as { id: string }[];
  const claimed: LetterRow[] = [];
  for (const { id } of due) {
    const r = db.prepare("UPDATE letters SET status = 'processing', updated_at = ? WHERE id = ? AND status = 'scheduled'").run(now(), id);
    if (r.changes === 1) claimed.push(db.prepare("SELECT * FROM letters WHERE id = ?").get(id) as LetterRow);
  }
  return claimed;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export const LETTER_FROM = "SIDESTAGE <letters@sidestage.my.id>";
export const LETTER_SUBJECT = "A Message from the past";

export function letterEmailHtml(opts: { hasJpeg: boolean; text: string }): string {
  const middle = opts.hasJpeg
    ? `<img src="cid:letter" alt="Your letter" style="width:100%;max-width:512px;display:block;margin:16px 0" />`
    : `<blockquote style="margin:24px 0;padding:20px 24px;background:#f5efe0;border-left:3px solid #C2071C;white-space:pre-wrap;font-size:16px;line-height:1.6">${escapeHtml(opts.text)}</blockquote>`;
  /* Plain normal email: no heading (subject already says it),
     default font, no display styling. */
  return `<div>
    <p>Written in another moment, in another time, these words were meant to find their way to you.</p>
    ${middle}
    <p>Take a moment, read it slowly.</p>
    <p>Sincerely,<br/>SIDESTAGE</p>
  </div>`;
}

async function sendViaResend(to: string, html: string, jpegBase64: string | null): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not set; letter email not sent");
  const body: Record<string, unknown> = { from: LETTER_FROM, to: [to], subject: LETTER_SUBJECT, html };
  if (jpegBase64) body.attachments = [{ filename: "letter.jpg", content: jpegBase64, content_id: "letter" }];
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 500);
    throw new Error(`Resend HTTP ${res.status}: ${detail}`);
  }
}

/** Retry delay after a failed attempt: 5 min · 2^(attempts before this failure), capped at 6 h. */
export function backoffMs(previousAttempts: number): number {
  return Math.min(5 * 60_000 * 2 ** previousAttempts, 6 * 3600_000);
}

/** Deliver one claimed (status='processing') letter. Records the outcome; never throws for send failures. */
export async function deliverLetter(letter: LetterRow): Promise<"sent" | "failed" | "retry"> {
  try {
    const row = db.prepare("SELECT payload_enc, payload_iv, jpeg_enc, jpeg_iv FROM letter_payloads WHERE letter_id = ?")
      .get(letter.id) as { payload_enc: string; payload_iv: string; jpeg_enc: string | null; jpeg_iv: string | null } | undefined;
    if (!row) throw new Error("payload missing");
    const payload = JSON.parse(decryptText(row.payload_enc, row.payload_iv)) as LetterPayload;
    const jpeg = row.jpeg_enc && row.jpeg_iv ? decryptJpeg(row.jpeg_enc, row.jpeg_iv) : null;
    await sendViaResend(letter.recipient_email, letterEmailHtml({ hasJpeg: !!jpeg, text: payload.text }), jpeg);

    const ts = now();
    tx(() => {
      db.prepare("UPDATE letters SET status = 'sent', sent_at = ?, updated_at = ?, next_attempt_at = NULL WHERE id = ?").run(ts, ts, letter.id);
      db.prepare("INSERT INTO delivery_attempts (letter_id, attempted_at, result) VALUES (?, ?, 'sent')").run(letter.id, ts);
      audit(letter.id, "worker", "delivered");
    });
    return "sent";
  } catch (e) {
    const msg = (e instanceof Error ? e.message : String(e)).slice(0, 1000);
    const ts = now();
    const attempts = letter.attempts + 1;
    const giveUp = attempts >= MAX_ATTEMPTS;
    tx(() => {
      if (giveUp) {
        db.prepare("UPDATE letters SET status = 'failed', attempts = ?, next_attempt_at = NULL, updated_at = ? WHERE id = ?").run(attempts, ts, letter.id);
      } else {
        const next = new Date(Date.now() + backoffMs(letter.attempts)).toISOString();
        db.prepare("UPDATE letters SET status = 'scheduled', attempts = ?, next_attempt_at = ?, updated_at = ? WHERE id = ?").run(attempts, next, ts, letter.id);
      }
      db.prepare("INSERT INTO delivery_attempts (letter_id, attempted_at, result, error) VALUES (?, ?, 'failed', ?)").run(letter.id, ts, msg);
      audit(letter.id, "worker", "delivery_failed");
    });
    return giveUp ? "failed" : "retry";
  }
}

/** Public desk data: total real letters + newest redacted metadata.
 *  Admin/test letters excluded. Contents and recipients never leave. */
export function publicLetters(): { count: number; latest: { created_at: string; deliver_at: string }[] } {
  const where = `FROM letters l JOIN users u ON u.id = l.sender_id
    WHERE u.role <> 'admin' AND l.status IN ('scheduled','processing','sent')`;
  const count = (db.prepare(`SELECT COUNT(*) n ${where}`).get() as { n: number }).n;
  const latest = db.prepare(
    `SELECT l.created_at, l.deliver_at ${where} ORDER BY l.created_at DESC, l.id DESC LIMIT 13`
  ).all() as { created_at: string; deliver_at: string }[];
  return { count, latest };
}
