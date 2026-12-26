import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { createLetter, listLetters, lettersCreatedToday, letterApiError } from "@/lib/letters";

export const dynamic = "force-dynamic";

const MAX_LETTERS_PER_DAY = 20;

// POST { recipientEmail, deliverAt, anonymous, payload: { text, template, font }, jpegBase64? }
export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    if (lettersCreatedToday(user.id) >= MAX_LETTERS_PER_DAY)
      return NextResponse.json({ error: `Limit reached: ${MAX_LETTERS_PER_DAY} letters per day` }, { status: 429 });
    const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!b || typeof b !== "object") return NextResponse.json({ error: "JSON body required" }, { status: 400 });
    const out = createLetter(user, {
      recipientEmail: b.recipientEmail,
      deliverAtISO: b.deliverAt,
      anonymous: b.anonymous,
      payload: b.payload,
      jpegBase64: b.jpegBase64,
      customDate: b.customDate,
    });
    return NextResponse.json(out, { status: 201 });
  } catch (e) { return letterApiError(e); }
}

export async function GET(req: Request) {
  try {
    const user = await requireUser(req);
    return NextResponse.json({ letters: listLetters(user.id) });
  } catch (e) { return letterApiError(e); }
}
