export type Profile = {
  name: string;
  email: string;
  college: string;
  skills: string[];
  interests: string;
  experience: string;
  updatedAt: string;
};

export type ProfessorPost = {
  id: string;
  userId: string;
  authorName: string;
  title: string;
  description: string;
  requiredSkills: string[];
  createdAt: string;
};

export type ApplicationEntry = {
  id: string;
  userId: string;
  title: string;
  company: string;
  status: "applied" | "interview" | "accepted" | "rejected";
  notes: string;
  date: string;
  createdAt: string;
};

export type UserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: string;
};

export type DatabaseShape = {
  users: UserRecord[];
  profiles: Record<string, Profile>;
  professorPosts: ProfessorPost[];
  applications: ApplicationEntry[];
};
