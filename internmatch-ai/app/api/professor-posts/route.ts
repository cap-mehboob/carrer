import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getSession } from "@/lib/auth";
import { addProfessorPost, listProfessorPosts } from "@/lib/database";
import type { ProfessorPost } from "@/lib/types";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const posts = await listProfessorPosts();
  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const requiredSkills = Array.isArray(body.requiredSkills)
      ? body.requiredSkills.map(String).filter(Boolean)
      : [];
    if (!title || !description) {
      return NextResponse.json({ error: "Title and description required" }, { status: 400 });
    }
    const post: ProfessorPost = {
      id: randomUUID(),
      userId: session.sub,
      authorName: session.name,
      title,
      description,
      requiredSkills,
      createdAt: new Date().toISOString(),
    };
    await addProfessorPost(post);
    return NextResponse.json({ post });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to post" }, { status: 500 });
  }
}
