import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const skills: string[] = Array.isArray(body.skills) ? body.skills.map(String) : [];
    const interests = String(body.interests ?? "");

    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      const pool = ["System Design", "SQL", "Docker", "Kubernetes", "GraphQL", "Rust", "Go", "AWS", "Figma"];
      const suggestions = pool.filter((s) => !skills.some((k) => k.toLowerCase() === s.toLowerCase())).slice(0, 5);
      return NextResponse.json({ suggestions });
    }

    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Given current skills: ${skills.join(", ") || "none"}. Interests: ${interests}. Suggest 5 short complementary technical skills for internships (single words or two-word phrases). Return JSON array of strings only, no markdown.`;
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const match = text.match(/\[[\s\S]*\]/);
    if (match) {
      const arr = JSON.parse(match[0]) as string[];
      return NextResponse.json({ suggestions: arr.slice(0, 8) });
    }
    return NextResponse.json({ suggestions: [] });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ suggestions: [] });
  }
}
