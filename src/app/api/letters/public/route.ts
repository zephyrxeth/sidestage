import { NextResponse } from "next/server";
import { publicLetters, letterApiError } from "@/lib/letters";

export const dynamic = "force-dynamic";

// Public counter + newest redacted desk metadata. No auth, no contents.
export async function GET() {
  try {
    return NextResponse.json(publicLetters());
  } catch (e) { return letterApiError(e); }
}
