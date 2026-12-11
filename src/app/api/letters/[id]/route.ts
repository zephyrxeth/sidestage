import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { updateLetter, cancelLetter, letterApiError } from "@/lib/letters";

export const dynamic = "force-dynamic";

// PATCH { version, recipientEmail?, deliverAt?, anonymous?, payload?, jpegBase64? }
// 404 for missing *and* for someone else's letter; 409 on version conflict or non-scheduled letter.
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser(req);
    const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!b || typeof b !== "object") return NextResponse.json({ error: "JSON body required" }, { status: 400 });
    const letter = updateLetter(user, params.id, {
      version: b.version,
      recipientEmail: b.recipientEmail,
      deliverAtISO: b.deliverAt,
      anonymous: b.anonymous,
      payload: b.payload,
      jpegBase64: b.jpegBase64,
    });
    return NextResponse.json({ letter });
  } catch (e) { return letterApiError(e); }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser(req);
    const letter = cancelLetter(user.id, params.id);
    return NextResponse.json({ letter });
  } catch (e) { return letterApiError(e); }
}
