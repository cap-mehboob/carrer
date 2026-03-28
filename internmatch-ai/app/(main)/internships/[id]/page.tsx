"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { computeSkillMatch, type ExternalJob } from "@/lib/jobs";
import { useJobStore } from "@/store/job-store";
import { CircularScore } from "@/components/circular-score";

export default function InternshipDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id ?? "");
  const stored = useJobStore((s) => s.selectedJob);
  const setSelectedJob = useJobStore((s) => s.setSelectedJob);

  const [job, setJob] = useState<ExternalJob | null>(stored?.id === id ? stored : null);
  const [studentSkills, setStudentSkills] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/jobs");
        const data = await res.json();
        if (cancelled) return;
        setStudentSkills(data.studentSkills ?? []);
        const found = (data.jobs as ExternalJob[]).find((j) => j.id === id) ?? null;
        if (found) {
          setJob(found);
          setSelectedJob(found);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, setSelectedJob]);

  useEffect(() => {
    if (stored?.id === id) setJob(stored);
  }, [stored, id]);

  const match = useMemo(() => {
    if (!job) return { score: 0, matched: [] as string[], missing: [] as string[] };
    return computeSkillMatch(studentSkills, job.requiredSkills);
  }, [job, studentSkills]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!job) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Listing not found</CardTitle>
          <CardDescription>Try returning to the listings page and opening again.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="secondary" onClick={() => router.push("/internships")}>
            Back to listings
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <Button variant="ghost" className="gap-2 px-0" asChild>
        <Link href="/internships">
          <ArrowLeft className="h-4 w-4" />
          All listings
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{job.source}</Badge>
              <span className="text-sm text-zinc-500 dark:text-zinc-400">{job.location}</span>
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">{job.title}</h1>
            <p className="text-lg text-zinc-600 dark:text-zinc-300">{job.company}</p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700 dark:text-zinc-200">{job.description}</p>
            </CardContent>
          </Card>
          <div className="flex flex-wrap gap-2">
            {job.requiredSkills.map((s) => (
              <Badge key={s} variant="secondary">
                {s}
              </Badge>
            ))}
          </div>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Your alignment</CardTitle>
            <CardDescription>Based on profile skills</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <CircularScore value={match.score} label="Match" sublabel={job.title} />
            <div className="w-full space-y-2 text-sm">
              <p className="font-medium text-zinc-900 dark:text-zinc-50">Gaps to close</p>
              <ul className="list-inside list-disc space-y-1 text-zinc-600 dark:text-zinc-300">
                {match.missing.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <Button asChild className="w-full">
              <Link href="/resume">Open resume generator</Link>
            </Button>
            {job.url ? (
              <Button asChild variant="outline" className="w-full">
                <a href={job.url} target="_blank" rel="noopener noreferrer">
                  Apply on source site
                </a>
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
