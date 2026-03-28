import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getProfile } from "@/lib/database";
import {
  fetchAggregatedJobs,
  filterJobsByLocation,
  filterJobsBySkills,
  searchJobs,
} from "@/lib/jobs";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  const location = searchParams.get("location") ?? "";
  const skillFilter = searchParams.get("skills"); // comma-separated
  const minOverlap = Number(searchParams.get("minOverlap") ?? "0");

  const { jobs: raw, usedMock } = await fetchAggregatedJobs();
  let jobs = raw;

  const profile = await getProfile(session.sub);
  const studentSkills = profile?.skills ?? [];
  if (skillFilter) {
    const skills = skillFilter.split(",").map((s) => s.trim()).filter(Boolean);
    jobs = filterJobsBySkills(jobs, skills, minOverlap || 1);
  } else if (minOverlap > 0 && studentSkills.length) {
    jobs = filterJobsBySkills(jobs, studentSkills, minOverlap);
  }

  if (location.trim()) {
    jobs = filterJobsByLocation(jobs, location);
  }
  if (q.trim()) {
    jobs = searchJobs(jobs, q);
  }

  return NextResponse.json({ jobs, usedMock, studentSkills });
}
