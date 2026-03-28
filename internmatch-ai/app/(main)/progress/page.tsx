"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import type { ApplicationEntry } from "@/lib/types";

const statusVariant: Record<ApplicationEntry["status"], "secondary" | "success" | "destructive" | "warning"> = {
  applied: "secondary",
  interview: "warning",
  accepted: "success",
  rejected: "destructive",
};

export default function ProgressPage() {
  const [applications, setApplications] = useState<ApplicationEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<ApplicationEntry["status"]>("applied");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const res = await fetch("/api/applications");
      const data = await res.json();
      setApplications(data.applications ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const funnel = useMemo(() => {
    const total = applications.length || 1;
    const applied = applications.filter((a) => a.status === "applied").length;
    const interview = applications.filter((a) => a.status === "interview").length;
    const accepted = applications.filter((a) => a.status === "accepted").length;
    return {
      appliedPct: Math.round((applied / total) * 100),
      interviewPct: Math.round((interview / total) * 100),
      acceptedPct: Math.round((accepted / total) * 100),
    };
  }, [applications]);

  async function addApplication(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, company, status, date, notes }),
      });
      if (res.ok) {
        setTitle("");
        setCompany("");
        setNotes("");
        setStatus("applied");
        await refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function patchStatus(id: string, next: ApplicationEntry["status"]) {
    const res = await fetch(`/api/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) await refresh();
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Progress tracking</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Applications, interviews, outcomes — persisted per user.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Applied share</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={funnel.appliedPct} />
            <p className="mt-2 text-xs text-zinc-500">{funnel.appliedPct}% of rows are still “applied”</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Interview share</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={funnel.interviewPct} />
            <p className="mt-2 text-xs text-zinc-500">{funnel.interviewPct}% in interview</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Accepted share</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={funnel.acceptedPct} />
            <p className="mt-2 text-xs text-zinc-500">{funnel.acceptedPct}% accepted</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add application</CardTitle>
          <CardDescription>Log sends, interviews, and results</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={addApplication} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Role</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required disabled={saving} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company">Company</Label>
              <Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} required disabled={saving} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as ApplicationEntry["status"])} disabled={saving}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="applied">Applied</SelectItem>
                  <SelectItem value="interview">Interview</SelectItem>
                  <SelectItem value="accepted">Accepted</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} disabled={saving} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} disabled={saving} rows={3} />
            </div>
            <div className="md:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save application"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-4 text-lg font-semibold">Timeline</h2>
        {loading ? (
          <p className="text-sm text-zinc-500">Loading…</p>
        ) : applications.length === 0 ? (
          <p className="text-sm text-zinc-500">No applications logged yet.</p>
        ) : (
          <div className="relative space-y-6 border-l border-zinc-200 pl-6 dark:border-zinc-800">
            {applications.map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="relative"
              >
                <span className="absolute -left-[9px] top-1.5 h-3 w-3 rounded-full bg-zinc-900 dark:bg-zinc-50" />
                <Card>
                  <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{a.title}</CardTitle>
                      <CardDescription>{a.company}</CardDescription>
                    </div>
                    <Badge variant={statusVariant[a.status]}>{a.status}</Badge>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-xs text-zinc-500">
                      {(() => {
                        try {
                          return format(parseISO(a.date), "MMM d, yyyy");
                        } catch {
                          return a.date;
                        }
                      })()}
                    </p>
                    {a.notes ? <p className="text-sm text-zinc-700 dark:text-zinc-200">{a.notes}</p> : null}
                    <div className="flex flex-wrap gap-2">
                      {(["applied", "interview", "accepted", "rejected"] as const).map((s) => (
                        <Button key={s} type="button" size="sm" variant={a.status === s ? "default" : "outline"} onClick={() => patchStatus(a.id, s)}>
                          Mark {s}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
