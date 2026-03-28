import type { Profile } from "./types";

export function profileCompletionPercent(p: Partial<Profile> | null): number {
  if (!p) return 0;
  let score = 0;
  if (p.name?.trim()) score += 15;
  if (p.email?.trim()) score += 15;
  if (p.college?.trim()) score += 15;
  if (p.skills && p.skills.length >= 2) score += 25;
  else if (p.skills && p.skills.length === 1) score += 12;
  if (p.interests?.trim() && p.interests.trim().length > 10) score += 15;
  if (p.experience?.trim() && p.experience.trim().length > 20) score += 15;
  return Math.min(100, score);
}

export function skillAlignmentOverview(studentSkills: string[]): number {
  if (!studentSkills.length) return 0;
  const breadth = Math.min(studentSkills.length / 6, 1);
  return Math.round(breadth * 100);
}
