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

  // Transient DB/network blips (remote libSQL, write contention with the
  // per-minute worker) used to surface as a one-off HTTP 500 and trip the
  // monitor's BROKEN alert, then succeed seconds later. Retry briefly:
  // claiming is atomic per row and deliverLetter records its own failures,
  // so a retry can neither double-send nor lose a letter.
  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const claimed = claimDueLetters(10);
      let sent = 0, failed = 0;
      for (const letter of claimed) {
        const r = await deliverLetter(letter);
        if (r === "sent") sent++; else failed++;
      }
      return NextResponse.json({ claimed: claimed.length, sent, failed });
    } catch (e) {
      lastError = e;
      console.error(`deliver-letters attempt ${attempt}/3 failed:`, e);
      if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 400));
    }
  }
  console.error("deliver-letters giving up:", lastError);
  return NextResponse.json({ error: "Server error" }, { status: 500 });
}
