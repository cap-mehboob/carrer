import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getProfile } from "@/lib/database";
import { generateTailoredResume } from "@/lib/gemini";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const jobDescription = String(body.job_description ?? "");
    const jobTitle = String(body.job_title ?? "");
    const company = String(body.company ?? "");
    if (!jobDescription.trim()) {
      return NextResponse.json({ error: "job_description required" }, { status: 400 });
    }
    const profile = await getProfile(session.sub);
    const student_profile = profile ?? {
      name: session.name,
      email: session.email,
      college: "",
      skills: [],
      interests: "",
      experience: "",
    };
    const text = await generateTailoredResume({
      student_profile: { ...student_profile, sessionName: session.name },
      job_description: jobDescription,
      job_title: jobTitle,
      company,
    });
    return NextResponse.json({ resume: text, usedMock: !process.env.GEMINI_API_KEY });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
