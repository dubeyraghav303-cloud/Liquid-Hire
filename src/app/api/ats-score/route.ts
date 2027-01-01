import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeResumeATS } from "@/lib/atsEngine";
import { checkRateLimit } from "@/lib/rateLimit";
import { createSupabaseServerClient } from "@/utils/supabase/server";

const requestSchema = z.object({
  resumeText: z.string().max(30000).optional(),
  jobDescription: z.string().max(30000).optional(),
});

export async function POST(req: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rate = checkRateLimit(`ats:${user.id}`, 60, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSec) },
        }
      );
    }

    let payload: z.infer<typeof requestSchema>;
    try {
      payload = requestSchema.parse(await req.json());
    } catch {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    let resumeText = payload.resumeText?.trim() || "";
    if (!resumeText) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("resume_text")
        .eq("id", user.id)
        .single();
      resumeText = profile?.resume_text?.trim() || "";
    }

    if (!resumeText) {
      return NextResponse.json(
        { error: "No resume text provided or found in profile." },
        { status: 400 }
      );
    }

    const analysis = analyzeResumeATS(resumeText, payload.jobDescription);
    return NextResponse.json(analysis);
  } catch (err: unknown) {
    console.error("ATS Score API Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
