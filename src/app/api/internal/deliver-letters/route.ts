import * as crypto from "crypto";
import { NextResponse } from "next/server";
import { claimDueLetters, deliverLetter } from "@/lib/letters";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Constant-time compare on SHA-256 digests, so differing lengths don't short-circuit. */
function keyMatches(given: string, expected: string): boolean {
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

// Called by a scheduler (cron) with header x-worker-key: $LETTER_WORKER_KEY. No session auth.
export async function POST(req: Request) {
  const expected = process.env.LETTER_WORKER_KEY;
  if (!expected) return NextResponse.json({ error: "Letter worker not configured" }, { status: 503 });
  if (!keyMatches(req.headers.get("x-worker-key") || "", expected))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const claimed = claimDueLetters(10);
    let sent = 0, failed = 0;
    for (const letter of claimed) {
      const r = await deliverLetter(letter);
      if (r === "sent") sent++; else failed++;
    }
    return NextResponse.json({ claimed: claimed.length, sent, failed });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
