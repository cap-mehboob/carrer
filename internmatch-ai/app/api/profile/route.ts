import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getProfile, saveProfile } from "@/lib/database";
import type { Profile } from "@/lib/types";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const profile = await getProfile(session.sub);
  return NextResponse.json({ profile });
}

export async function PUT(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const profile: Profile = {
      name: String(body.name ?? session.name),
      email: String(body.email ?? session.email),
      college: String(body.college ?? ""),
      skills: Array.isArray(body.skills) ? body.skills.map(String) : [],
      interests: String(body.interests ?? ""),
      experience: String(body.experience ?? ""),
      updatedAt: new Date().toISOString(),
    };
    await saveProfile(session.sub, profile);
    return NextResponse.json({ profile });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Save failed" }, { status: 500 });
  }
}
