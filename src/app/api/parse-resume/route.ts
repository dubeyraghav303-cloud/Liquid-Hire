import { NextResponse } from "next/server";
import { MAX_PDF_BYTES } from "@/lib/config";
import { checkRateLimit } from "@/lib/rateLimit";
import { createSupabaseServerClient } from "@/utils/supabase/server";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdf = require("pdf-parse") as (dataBuffer: Buffer) => Promise<{ text: string }>;

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_RESUME_CHARS = 12000;

export async function POST(req: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rate = checkRateLimit(`parse-resume:${user.id}`, 20, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Missing PDF file." }, { status: 400 });
    }

    if (file.size > MAX_PDF_BYTES) {
      return NextResponse.json({ error: "PDF exceeds the 5MB limit." }, { status: 413 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (buffer.subarray(0, 4).toString("ascii") !== "%PDF") {
      return NextResponse.json({ error: "Uploaded file is not a valid PDF." }, { status: 400 });
    }

    const parsed = await pdf(buffer);
    const text = (parsed.text || "").trim().slice(0, MAX_RESUME_CHARS);

    return NextResponse.json({ text });
  } catch (err) {
    console.error("Parse Resume API Error:", err);
    return NextResponse.json({ error: "Invalid or unreadable PDF." }, { status: 400 });
  }
}
