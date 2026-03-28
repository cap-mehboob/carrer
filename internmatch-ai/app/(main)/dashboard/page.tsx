"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { profileCompletionPercent, skillAlignmentOverview } from "@/lib/profile-score";
import type { ApplicationEntry } from "@/lib/types";
import type { Profile } from "@/lib/types";

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [applications, setApplications] = useState<ApplicationEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [pr, app] = await Promise.all([fetch("/api/profile"), fetch("/api/applications")]);
        const pj = await pr.json();
        const aj = await app.json();
        if (cancelled) return;
        setProfile(pj.profile ?? null);
        setApplications(aj.applications ?? []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const completion = profileCompletionPercent(profile);
  const alignment = skillAlignmentOverview(profile?.skills ?? []);

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = { applied: 0, interview: 0, accepted: 0, rejected: 0 };
    for (const a of applications) {
      map[a.status]++;
    }
    return [
      { name: "Applied", count: map.applied },
      { name: "Interview", count: map.interview },
      { name: "Accepted", count: map.accepted },
      { name: "Rejected", count: map.rejected },
    ];
  }, [applications]);

  const pipelinePercent = applications.length
    ? Math.round(
        (applications.filter((a) => a.status === "accepted").length / applications.length) * 100,
      )
    : 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Your internship pipeline at a glance.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Profile completion</CardDescription>
            <CardTitle className="text-3xl tabular-nums">{loading ? "—" : `${completion}%`}</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-3 w-full" /> : <Progress value={completion} />}
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              Finish your profile to unlock better matches.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Skill alignment</CardDescription>
            <CardTitle className="text-3xl tabular-nums">{loading ? "—" : `${alignment}%`}</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-3 w-full" /> : <Progress value={alignment} />}
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">Breadth based on skills added.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Applications progress</CardDescription>
            <CardTitle className="text-3xl tabular-nums">
              {loading ? "—" : `${applications.length} tracked`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-3 w-full" /> : <Progress value={pipelinePercent} />}
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              Acceptance ratio of tracked applications.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pipeline mix</CardTitle>
            <CardDescription>Applications by stage</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {loading ? (
              <Skeleton className="h-full w-full rounded-lg" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusCounts} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
                  <XAxis dataKey="name" tick={{ fill: "currentColor", fontSize: 12 }} stroke="transparent" />
                  <YAxis allowDecimals={false} tick={{ fill: "currentColor", fontSize: 12 }} stroke="transparent" />
                  <Tooltip
                    cursor={{ fill: "rgba(0,0,0,0.04)" }}
                    contentStyle={{ borderRadius: 8, border: "1px solid #e4e4e7" }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} className="fill-zinc-900 dark:fill-zinc-100" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Latest application updates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <>
                <Skeleton className="h-14 w-full rounded-lg" />
                <Skeleton className="h-14 w-full rounded-lg" />
              </>
            ) : applications.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">No applications yet — add one on Progress.</p>
            ) : (
              applications.slice(0, 5).map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-lg border border-zinc-200/80 px-3 py-2 dark:border-zinc-800"
                >
                  <div>
                    <p className="text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{a.company}</p>
                  </div>
                  <Badge variant={a.status === "accepted" ? "success" : a.status === "rejected" ? "destructive" : "secondary"}>
                    {a.status}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
