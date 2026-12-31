import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeResumeATS } from "@/lib/atsEngine";
import { createSupabaseServerClient } from "@/utils/supabase/server";

const requestSchema = z.object({
  resumeText: z.string().optional(),
  jobDescription: z.string().optional(),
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
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
