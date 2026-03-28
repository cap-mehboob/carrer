import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getSession } from "@/lib/auth";
import { addApplication, listApplications } from "@/lib/database";
import type { ApplicationEntry } from "@/lib/types";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const applications = await listApplications(session.sub);
  return NextResponse.json({ applications });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const company = String(body.company ?? "").trim();
    const status = body.status as ApplicationEntry["status"];
    const allowed: ApplicationEntry["status"][] = ["applied", "interview", "accepted", "rejected"];
    if (!title || !company || !allowed.includes(status)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
    const entry: ApplicationEntry = {
      id: randomUUID(),
      userId: session.sub,
      title,
      company,
      status,
      notes: String(body.notes ?? ""),
      date: String(body.date ?? new Date().toISOString().slice(0, 10)),
      createdAt: new Date().toISOString(),
    };
    await addApplication(entry);
    return NextResponse.json({ application: entry });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
