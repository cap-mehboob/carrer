"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { profileCompletionPercent } from "@/lib/profile-score";
import type { Profile } from "@/lib/types";

const PRESET_SKILLS = [
  "TypeScript",
  "JavaScript",
  "React",
  "Next.js",
  "Node.js",
  "Python",
  "SQL",
  "PostgreSQL",
  "MongoDB",
  "Machine Learning",
  "PyTorch",
  "Tailwind CSS",
  "Docker",
  "AWS",
  "Git",
  "Statistics",
];

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [college, setCollege] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [interests, setInterests] = useState("");
  const [experience, setExperience] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [suggesting, setSuggesting] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/profile");
        const data = await res.json();
        if (cancelled) return;
        const p = data.profile as Profile | null;
        if (p) {
          setName(p.name);
          setEmail(p.email);
          setCollege(p.college);
          setSkills(p.skills);
          setInterests(p.interests);
          setExperience(p.experience);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const draft: Partial<Profile> = useMemo(
    () => ({ name, email, college, skills, interests, experience }),
    [name, email, college, skills, interests, experience],
  );

  const completion = profileCompletionPercent(draft as Profile);

  function addSkill(s: string) {
    const t = s.trim();
    if (!t) return;
    if (skills.some((k) => k.toLowerCase() === t.toLowerCase())) return;
    setSkills((prev) => [...prev, t]);
    setSkillInput("");
  }

  function removeSkill(s: string) {
    setSkills((prev) => prev.filter((k) => k !== s));
  }

  async function save() {
    setMessage(null);
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, college, skills, interests, experience }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error ?? "Could not save");
        return;
      }
      setMessage("Profile saved.");
    } finally {
      setSaving(false);
    }
  }

  async function fetchSuggestions() {
    setSuggesting(true);
    setSuggestions([]);
    try {
      const res = await fetch("/api/skill-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills, interests }),
      });
      const data = await res.json();
      setSuggestions(data.suggestions ?? []);
    } finally {
      setSuggesting(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Student profile</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Keep this fresh — it powers alignment, filters, and resume generation.
          </p>
        </div>
        <div className="w-full max-w-xs rounded-xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Completion</p>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-2xl font-semibold tabular-nums">{loading ? "—" : `${completion}%`}</span>
            {!loading ? <Progress value={completion} className="flex-1" /> : null}
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Basics</CardTitle>
          <CardDescription>Name, email, and school</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} disabled={loading} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="college">College</Label>
            <Input id="college" value={college} onChange={(e) => setCollege(e.target.value)} disabled={loading} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Skills</CardTitle>
            <CardDescription>Quick-add presets or type your own tags</CardDescription>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={fetchSuggestions} disabled={suggesting || loading}>
            {suggesting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            AI suggestions
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {PRESET_SKILLS.map((s) => (
              <Button key={s} type="button" variant="outline" size="sm" className="h-8 rounded-full" onClick={() => addSkill(s)}>
                + {s}
              </Button>
            ))}
          </div>
          {suggestions.length ? (
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <Button key={s} type="button" variant="ghost" size="sm" className="h-8 rounded-full" onClick={() => addSkill(s)}>
                  + {s}
                </Button>
              ))}
            </div>
          ) : null}
          <div className="flex gap-2">
            <Input
              placeholder="Add a skill and press Enter"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill(skillInput);
                }
              }}
            />
            <Button type="button" onClick={() => addSkill(skillInput)}>
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <Badge key={s} variant="secondary" className="gap-1 pr-1">
                {s}
                <button type="button" className="ml-1 rounded p-0.5 hover:bg-zinc-200 dark:hover:bg-zinc-700" onClick={() => removeSkill(s)} aria-label={`Remove ${s}`}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Interests & experience</CardTitle>
          <CardDescription>Used for narrative resume sections</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="interests">Interests</Label>
            <Textarea id="interests" value={interests} onChange={(e) => setInterests(e.target.value)} disabled={loading} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="experience">Projects & internships</Label>
            <Textarea id="experience" value={experience} onChange={(e) => setExperience(e.target.value)} disabled={loading} rows={8} />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-4">
        <Button onClick={save} disabled={saving || loading}>
          {saving ? "Saving…" : "Save profile"}
        </Button>
        {message ? <span className="text-sm text-zinc-600 dark:text-zinc-300">{message}</span> : null}
      </div>
    </motion.div>
  );
}
