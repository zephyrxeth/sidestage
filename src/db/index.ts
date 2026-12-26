import Database from "libsql";
import fs from "fs";
import path from "path";

/**
 * libSQL/Turso driver — drop-in compatible dengan better-sqlite3.
 * Env:
 *   TURSO_DATABASE_URL  libsql://<db>-<org>.turso.io  (kosong = lokal file)
 *   TURSO_AUTH_TOKEN    turso db tokens create ...
 *   SIDESTAGE_DB        path SQLite lokal (default data/sidestage.db)
 *   (alias lama PANGGUNG_DB masih didukung)
 */

const localPath = process.env.SIDESTAGE_DB || process.env.PANGGUNG_DB || path.join(process.cwd(), "data", "sidestage.db");
if (!process.env.TURSO_DATABASE_URL) fs.mkdirSync(path.dirname(localPath), { recursive: true });

export const db = process.env.TURSO_DATABASE_URL
  ? new Database(process.env.TURSO_DATABASE_URL, { authToken: process.env.TURSO_AUTH_TOKEN } as any)
  : new Database(localPath);

/**
 * Local-file init must tolerate many processes opening the same file at once —
 * `next build` collects page data in parallel workers, each importing this module.
 * Before: no busy timeout + every process switching to WAL and writing the schema
 * unguarded → SQLITE_BUSY / SQLITE_BUSY_RECOVERY and a failed build.
 * Now: (1) busy timeout so lock waits queue instead of failing; (2) switch to WAL
 * only when the file isn't WAL yet, retrying briefly — SQLite returns BUSY for that
 * switch without calling the busy handler while other connections are open;
 * (3) schema (idempotent CREATE … IF NOT EXISTS) runs in one BEGIN IMMEDIATE
 * transaction, so writers take the lock up front and serialise via the timeout.
 */
const isLocal = !process.env.TURSO_DATABASE_URL && typeof (db as any).pragma === "function";
const isBusy = (e: any) => String(e?.code || "").startsWith("SQLITE_BUSY");
const sleepSync = (ms: number) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

if (isLocal) {
  (db as any).pragma("busy_timeout = 5000");
  for (let attempt = 0; ; attempt++) {
    try {
      const mode = (db.prepare("PRAGMA journal_mode").get() as { journal_mode?: string } | undefined)?.journal_mode;
      if (String(mode).toLowerCase() !== "wal") (db as any).pragma("journal_mode = WAL");
      break;
    } catch (e) {
      if (!isBusy(e) || attempt >= 100) throw e;
      sleepSync(25 + Math.floor(Math.random() * 50));
    }
  }
}

export function migrate() {
  const schema = fs.readFileSync(path.join(process.cwd(), "src", "db", "schema.sql"), "utf8");
  if (!isLocal) {
    try { db.exec(schema); } catch (e: any) { if (!String(e?.message).includes("already exists")) throw e; }
  } else {
    db.exec("BEGIN IMMEDIATE");
    try {
      db.exec(schema);
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  // Columns added after launch: CREATE TABLE IF NOT EXISTS never alters an
  // existing table, so add them here and ignore "duplicate column".
  for (const alter of [
    "ALTER TABLE users ADD COLUMN one_month_grant INTEGER NOT NULL DEFAULT 0",
    "ALTER TABLE users ADD COLUMN grant_deliver_date TEXT",
    "ALTER TABLE users ADD COLUMN custom_date_grant INTEGER NOT NULL DEFAULT 0",
  ]) {
    try { db.exec(alter); } catch (e: any) {
      if (!/duplicate column|already exists/i.test(String(e?.message))) throw e;
    }
  }
}
migrate();

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
