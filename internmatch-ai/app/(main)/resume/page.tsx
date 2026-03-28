"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download, Loader2, Sparkles } from "lucide-react";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { type ExternalJob } from "@/lib/jobs";
import { useJobStore } from "@/store/job-store";

export default function ResumePage() {
  const selectedFromStore = useJobStore((s) => s.selectedJob);
  const setSelectedJob = useJobStore((s) => s.setSelectedJob);
  const [jobs, setJobs] = useState<ExternalJob[]>([]);
  const [jobId, setJobId] = useState<string>("");
  const [resume, setResume] = useState("");
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [usedMock, setUsedMock] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingJobs(true);
      try {
        const res = await fetch("/api/jobs");
        const data = await res.json();
        if (cancelled) return;
        const list = (data.jobs as ExternalJob[]) ?? [];
        setJobs(list);
        const pref = selectedFromStore && list.some((j) => j.id === selectedFromStore.id) ? selectedFromStore.id : list[0]?.id ?? "";
        setJobId(pref);
        setUsedMock(!!data.usedMock);
      } finally {
        if (!cancelled) setLoadingJobs(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedFromStore]);

  const selected = jobs.find((j) => j.id === jobId) ?? null;

  useEffect(() => {
    if (selected) setSelectedJob(selected);
  }, [selected, setSelectedJob]);

  async function generate() {
    if (!selected) return;
    setError(null);
    setGenerating(true);
    try {
      const res = await fetch("/api/resume/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_description: selected.description,
          job_title: selected.title,
          company: selected.company,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Generation failed");
        return;
      }
      setResume(data.resume ?? "");
      if (typeof data.usedMock === "boolean") setUsedMock(data.usedMock);
    } finally {
      setGenerating(false);
    }
  }

  function downloadPdf() {
    if (!resume.trim()) return;
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const margin = 48;
    const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    const lines = doc.splitTextToSize(resume, maxWidth);
    let y = margin;
    const lineHeight = 14;
    for (const line of lines) {
      if (y > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += lineHeight;
    }
    doc.save(`${selected?.company ?? "internship"}-resume.pdf`);
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Resume generator</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Pick an internship, then generate tailored copy with Gemini (mock output if no API key).
        </p>
        {usedMock !== null ? (
          <Badge variant="secondary" className="mt-2">
            {usedMock ? "Gemini: mock / offline" : "Gemini: live"}
          </Badge>
        ) : null}
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Target role</CardTitle>
            <CardDescription>Uses listing description as context</CardDescription>
          </div>
          <Button type="button" onClick={generate} disabled={generating || !selected || loadingJobs} className="gap-2">
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Generate tailored resume
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {loadingJobs ? (
            <p className="text-sm text-zinc-500">Loading listings…</p>
          ) : (
            <Select value={jobId} onValueChange={setJobId}>
              <SelectTrigger className="max-w-xl">
                <SelectValue placeholder="Select internship" />
              </SelectTrigger>
              <SelectContent>
                {jobs.map((j) => (
                  <SelectItem key={j.id} value={j.id}>
                    {j.title} — {j.company}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {selected ? (
            <div className="rounded-lg border border-zinc-200/80 bg-zinc-50 p-4 text-sm dark:border-zinc-800 dark:bg-zinc-900/40">
              <p className="font-medium text-zinc-900 dark:text-zinc-50">{selected.title}</p>
              <p className="text-zinc-600 dark:text-zinc-300">{selected.company}</p>
              <p className="mt-2 line-clamp-4 text-zinc-600 dark:text-zinc-400">{selected.description}</p>
            </div>
          ) : null}
          {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Output</CardTitle>
            <CardDescription>Edit freely, then export</CardDescription>
          </div>
          <Button type="button" variant="secondary" onClick={downloadPdf} disabled={!resume.trim()} className="gap-2">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </CardHeader>
        <CardContent>
          <Textarea value={resume} onChange={(e) => setResume(e.target.value)} rows={18} className="font-mono text-sm" placeholder="Generated resume will appear here." />
        </CardContent>
      </Card>
    </motion.div>
  );
}
