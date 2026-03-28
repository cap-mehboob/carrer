import { GoogleGenerativeAI } from "@google/generative-ai";

export type ResumeInput = {
  student_profile: Record<string, unknown>;
  job_description: string;
  job_title?: string;
  company?: string;
};

function mockResume(input: ResumeInput): string {
  const p = input.student_profile as {
    name?: string;
    email?: string;
    skills?: string[];
    interests?: string;
    experience?: string;
    college?: string;
  };
  const skills = (p.skills ?? []).join(", ");
  return [
    `${p.name ?? "Student"} | ${p.email ?? ""}`,
    `${p.college ?? "University"}`,
    "",
    "SUMMARY",
    `Aspiring technologist with strengths in ${skills || "software development"}. ${p.interests ?? ""}`,
    "",
    "EXPERIENCE & PROJECTS",
    p.experience ?? "Add experience in your profile to strengthen this section.",
    "",
    "SKILLS",
    skills || "JavaScript, React, Node.js",
    "",
    "TAILORED FOR ROLE",
    `${input.job_title ?? "Role"} @ ${input.company ?? "Company"}`,
    "",
    "HIGHLIGHTS",
    `Aligned with job needs: pulled key themes from the description below.`,
    input.job_description.slice(0, 800) + (input.job_description.length > 800 ? "…" : ""),
  ].join("\n");
}

export async function generateTailoredResume(input: ResumeInput): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    await new Promise((r) => setTimeout(r, 400));
    return mockResume(input);
  }

  const genAI = new GoogleGenerativeAI(key);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `You are a resume writer. Given a student profile (JSON) and a job description, output a concise, professional resume text with sections: HEADER (name, email, college), SUMMARY (2-3 sentences), SKILLS (comma list), EXPERIENCE (bullet points refined from their experience), PROJECTS (if any), EDUCATION. Tailor wording to the job. Use plain text, no markdown.\n\nSTUDENT_PROFILE:\n${JSON.stringify(input.student_profile, null, 2)}\n\nJOB:\nTitle: ${input.job_title ?? ""}\nCompany: ${input.company ?? ""}\n\nDESCRIPTION:\n${input.job_description}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  if (!text?.trim()) return mockResume(input);
  return text.trim();
}
