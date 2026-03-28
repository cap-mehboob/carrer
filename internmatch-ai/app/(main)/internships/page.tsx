"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { type ExternalJob } from "@/lib/jobs";
import { useJobStore } from "@/store/job-store";

export default function InternshipsPage() {
  const [jobs, setJobs] = useState<ExternalJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [skillFilter, setSkillFilter] = useState("");
  const [useMySkills, setUseMySkills] = useState(false);
  const [usedMock, setUsedMock] = useState(false);
  const setSelectedJob = useJobStore((s) => s.setSelectedJob);

  async function fetchJobs() {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (location.trim()) params.set("location", location.trim());
      if (skillFilter.trim()) params.set("skills", skillFilter);
      if (useMySkills) params.set("minOverlap", "1");
      const res = await fetch(`/api/jobs?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to load");
        return;
      }
      setJobs(data.jobs ?? []);
      setUsedMock(!!data.usedMock);
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hint = useMemo(
    () =>
      usedMock
        ? "Showing curated mock listings (LinkedIn / Indeed style). Plug in API keys for live data."
        : "Live listings loaded.",
    [usedMock],
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Internship listings</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{hint}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search & filters</CardTitle>
          <CardDescription>Skill-based and location filters call the same aggregated jobs service</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-end">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <Input className="pl-9" placeholder="Search title, company, description" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="relative flex-1 min-w-[180px]">
            <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <Input className="pl-9" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
          <Input
            className="md:w-56"
            placeholder="Skills filter (comma-separated)"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
          />
          <Button type="button" variant={useMySkills ? "default" : "secondary"} onClick={() => setUseMySkills((v) => !v)}>
            {useMySkills ? "Using my skills" : "Filter by my profile"}
          </Button>
          <Button type="button" onClick={fetchJobs} disabled={loading}>
            {loading ? "Loading…" : "Apply"}
          </Button>
        </CardContent>
      </Card>

      {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}

      <div className="grid gap-4 md:grid-cols-2">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-52 rounded-xl" />)
          : jobs.map((job) => (
              <motion.div key={job.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="h-full">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-lg leading-snug">{job.title}</CardTitle>
                      <Badge variant="outline">{job.source}</Badge>
                    </div>
                    <CardDescription className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                      <span>{job.company}</span>
                      <span>·</span>
                      <span>{job.location}</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="line-clamp-3 text-sm text-zinc-600 dark:text-zinc-300">{job.description}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {job.requiredSkills.map((s) => (
                        <Badge key={s} variant="secondary">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                  <CardFooter className="flex flex-wrap gap-2">
                    <Button asChild variant="default">
                      <Link
                        href={`/internships/${job.id}`}
                        onClick={() => {
                          setSelectedJob(job);
                        }}
                      >
                        View details
                      </Link>
                    </Button>
                    {job.url ? (
                      <Button asChild variant="outline">
                        <a href={job.url} target="_blank" rel="noopener noreferrer">
                          Open source
                        </a>
                      </Button>
                    ) : null}
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
      </div>

      {!loading && jobs.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">No matches — loosen filters or update your profile skills.</p>
      ) : null}
    </motion.div>
  );
}
