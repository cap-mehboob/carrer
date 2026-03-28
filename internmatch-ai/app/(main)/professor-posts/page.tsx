"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import type { ProfessorPost } from "@/lib/types";
import { X } from "lucide-react";

export default function ProfessorPostsPage() {
  const [posts, setPosts] = useState<ProfessorPost[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    try {
      const res = await fetch("/api/professor-posts");
      const data = await res.json();
      setPosts(data.posts ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  function addSkill() {
    const t = skillInput.trim();
    if (!t) return;
    if (requiredSkills.some((s) => s.toLowerCase() === t.toLowerCase())) return;
    setRequiredSkills((p) => [...p, t]);
    setSkillInput("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      const res = await fetch("/api/professor-posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, requiredSkills }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error ?? "Failed to post");
        return;
      }
      setTitle("");
      setDescription("");
      setRequiredSkills([]);
      setMessage("Internship posted.");
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Professor postings</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Publish opportunities for students — stored in the shared project database.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New internship</CardTitle>
          <CardDescription>Title, description, and required skills</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required disabled={saving} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} required rows={6} disabled={saving} />
            </div>
            <div className="space-y-2">
              <Label>Required skills</Label>
              <div className="flex gap-2">
                <Input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  placeholder="Add skill, Enter"
                  disabled={saving}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                />
                <Button type="button" onClick={addSkill} disabled={saving}>
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {requiredSkills.map((s) => (
                  <Badge key={s} variant="secondary" className="gap-1 pr-1">
                    {s}
                    <button
                      type="button"
                      className="ml-1 rounded p-0.5 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                      onClick={() => setRequiredSkills((p) => p.filter((x) => x !== s))}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? "Publishing…" : "Save posting"}
            </Button>
            {message ? <p className="text-sm text-zinc-600 dark:text-zinc-300">{message}</p> : null}
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-4 text-lg font-semibold">Posted internships</h2>
        {loading ? (
          <p className="text-sm text-zinc-500">Loading…</p>
        ) : posts.length === 0 ? (
          <p className="text-sm text-zinc-500">No postings yet.</p>
        ) : (
          <div className="space-y-4">
            {posts.map((p) => (
              <Card key={p.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{p.title}</CardTitle>
                  <CardDescription>
                    {p.authorName} · {new Date(p.createdAt).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-zinc-700 dark:text-zinc-200">{p.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {p.requiredSkills.map((s) => (
                      <Badge key={s} variant="outline">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
