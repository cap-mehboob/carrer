import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { updateApplication } from "@/lib/database";
import type { ApplicationEntry } from "@/lib/types";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  try {
    const body = await req.json();
    const patch: Partial<Pick<ApplicationEntry, "status" | "notes" | "date" | "title" | "company">> = {};
    if (body.status) {
      const allowed: ApplicationEntry["status"][] = ["applied", "interview", "accepted", "rejected"];
      if (!allowed.includes(body.status)) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
      }
      patch.status = body.status;
    }
    if (typeof body.notes === "string") patch.notes = body.notes;
    if (typeof body.date === "string") patch.date = body.date;
    if (typeof body.title === "string") patch.title = body.title;
    if (typeof body.company === "string") patch.company = body.company;
    const updated = await updateApplication(session.sub, id, patch);
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ application: updated });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
