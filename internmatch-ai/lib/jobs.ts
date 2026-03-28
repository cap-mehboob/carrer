export type ExternalJob = {
  id: string;
  source: "linkedin" | "indeed" | "mock";
  title: string;
  company: string;
  location: string;
  description: string;
  requiredSkills: string[];
  url?: string;
};

const MOCK_JOBS: ExternalJob[] = [
  {
    id: "mock-1",
    source: "linkedin",
    title: "Software Engineering Intern",
    company: "Nimbus Labs",
    location: "San Francisco, CA",
    description:
      "Build scalable APIs and collaborate on a modern React stack. Experience with TypeScript, Node.js, and PostgreSQL preferred.",
    requiredSkills: ["TypeScript", "React", "Node.js", "PostgreSQL", "Git"],
    url: "https://www.linkedin.com/jobs/",
  },
  {
    id: "mock-2",
    source: "indeed",
    title: "ML Research Intern",
    company: "Helix AI",
    location: "Remote",
    description:
      "Assist with model evaluation and data pipelines. Python, PyTorch, and fundamentals of NLP required.",
    requiredSkills: ["Python", "PyTorch", "Machine Learning", "Statistics"],
    url: "https://www.indeed.com/",
  },
  {
    id: "mock-3",
    source: "linkedin",
    title: "Frontend Developer Intern",
    company: "Aperture UI",
    location: "Austin, TX",
    description:
      "Ship accessible dashboards with Next.js and Tailwind. Strong CSS and component architecture skills.",
    requiredSkills: ["React", "Next.js", "Tailwind CSS", "JavaScript"],
    url: "https://www.linkedin.com/jobs/",
  },
  {
    id: "mock-4",
    source: "indeed",
    title: "Data Science Intern",
    company: "Polar Metrics",
    location: "New York, NY",
    description: "Analyze product experiments with SQL and Python. Visualization with modern BI tools.",
    requiredSkills: ["Python", "SQL", "Pandas", "Statistics"],
    url: "https://www.indeed.com/",
  },
  {
    id: "mock-5",
    source: "mock",
    title: "DevOps Intern",
    company: "Relay Cloud",
    location: "Seattle, WA",
    description: "CI/CD, containers, and observability. Docker and Kubernetes experience a plus.",
    requiredSkills: ["Docker", "Kubernetes", "AWS", "Linux", "CI/CD"],
  },
];

/** Simulates LinkedIn / Indeed aggregation; replace with real APIs when keys are available. */
export async function fetchAggregatedJobs(): Promise<{ jobs: ExternalJob[]; usedMock: boolean }> {
  const linkedInKey = process.env.LINKEDIN_CLIENT_ID;
  const indeedKey = process.env.INDEED_PUBLISHER_ID;

  if (linkedInKey && indeedKey) {
    // Placeholder: official public job search APIs are limited; keep mock as fallback branch.
  }

  await new Promise((r) => setTimeout(r, 200));
  return { jobs: MOCK_JOBS, usedMock: true };
}

export function filterJobsBySkills(jobs: ExternalJob[], skills: string[], minOverlap = 1): ExternalJob[] {
  const norm = (s: string) => s.toLowerCase().trim();
  const set = new Set(skills.map(norm));
  return jobs.filter((job) => {
    const matches = job.requiredSkills.filter((r) => set.has(norm(r))).length;
    return matches >= minOverlap;
  });
}

export function filterJobsByLocation(jobs: ExternalJob[], locationQuery: string): ExternalJob[] {
  const q = locationQuery.trim().toLowerCase();
  if (!q) return jobs;
  return jobs.filter((j) => j.location.toLowerCase().includes(q));
}

export function searchJobs(jobs: ExternalJob[], query: string): ExternalJob[] {
  const q = query.trim().toLowerCase();
  if (!q) return jobs;
  return jobs.filter(
    (j) =>
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      j.description.toLowerCase().includes(q),
  );
}

export function computeSkillMatch(studentSkills: string[], required: string[]): {
  score: number;
  matched: string[];
  missing: string[];
} {
  const norm = (s: string) => s.toLowerCase().trim();
  const student = new Set(studentSkills.map(norm));
  const matched: string[] = [];
  const missing: string[] = [];
  for (const r of required) {
    if (student.has(norm(r))) matched.push(r);
    else missing.push(r);
  }
  const total = required.length || 1;
  const score = Math.round((matched.length / total) * 100);
  return { score, matched, missing };
}
