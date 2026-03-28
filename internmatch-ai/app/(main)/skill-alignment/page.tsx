"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CircularScore } from "@/components/circular-score";
import { computeSkillMatch, type ExternalJob } from "@/lib/jobs";
import { useJobStore } from "@/store/job-store";

export default function SkillAlignmentPage() {
  const [jobs, setJobs] = useState<ExternalJob[]>([]);
  const [studentSkills, setStudentSkills] = useState<string[]>([]);
  const [usedMock, setUsedMock] = useState(false);
  const [loading, setLoading] = useState(true);
  const [jobId, setJobId] = useState<string>("");
  const setSelectedJob = useJobStore((s) => s.setSelectedJob);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/jobs");
        const data = await res.json();
        if (cancelled) return;
        setJobs(data.jobs ?? []);
        setStudentSkills(data.studentSkills ?? []);
        setUsedMock(!!data.usedMock);
        const first = (data.jobs ?? [])[0]?.id ?? "";
        setJobId(first);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = useMemo(() => jobs.find((j) => j.id === jobId) ?? null, [jobs, jobId]);

  const match = useMemo(() => {
    if (!selected) return { score: 0, matched: [] as string[], missing: [] as string[] };
    return computeSkillMatch(studentSkills, selected.requiredSkills);
  }, [selected, studentSkills]);

  useEffect(() => {
    if (selected) setSelectedJob(selected);
  }, [selected, setSelectedJob]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Skill alignment</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Rule-based score: matched required skills ÷ total required skills.
          {usedMock ? " Jobs are mock LinkedIn / Indeed style listings." : ""}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select a role</CardTitle>
          <CardDescription>Compare your profile skills to required skills</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {loading ? (
            <Skeleton className="h-10 w-full max-w-md" />
          ) : (
            <Select value={jobId} onValueChange={setJobId}>
              <SelectTrigger className="max-w-md">
                <SelectValue placeholder="Choose internship" />
              </SelectTrigger>
              <SelectContent>
                {jobs.map((j) => (
                  <SelectItem key={j.id} value={j.id}>
                    {j.title} · {j.company} ({j.source})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <div className="grid gap-8 md:grid-cols-2">
            <div className="flex justify-center rounded-xl border border-zinc-200/80 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
              {loading ? <Skeleton className="h-40 w-40 rounded-full" /> : <CircularScore value={match.score} label="Role match" sublabel={selected?.title} />}
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Matched skills</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {match.matched.length ? (
                    match.matched.map((s) => (
                      <Badge key={s} variant="success">
                        {s}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-zinc-500 dark:text-zinc-400">None yet — update your profile.</span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Missing skills</p>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-zinc-600 dark:text-zinc-300">
                  {match.missing.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
