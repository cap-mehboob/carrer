import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { ApplicationEntry, DatabaseShape, ProfessorPost, Profile, UserRecord } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "internmatch.json");

let queue: Promise<unknown> = Promise.resolve();

function runLocked<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.then(fn, fn);
  queue = next.then(() => undefined, () => undefined);
  return next;
}

const emptyDb = (): DatabaseShape => ({
  users: [],
  profiles: {},
  professorPosts: [],
  applications: [],
});

export async function readDb(): Promise<DatabaseShape> {
  try {
    const raw = await readFile(DB_PATH, "utf8");
    return JSON.parse(raw) as DatabaseShape;
  } catch {
    return emptyDb();
  }
}

export async function writeDb(data: DatabaseShape): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

export async function withDb<T>(fn: (db: DatabaseShape) => Promise<{ db: DatabaseShape; result: T }>): Promise<T> {
  return runLocked(async () => {
    const db = await readDb();
    const { db: next, result } = await fn(db);
    await writeDb(next);
    return result;
  });
}

export async function findUserByEmail(email: string): Promise<UserRecord | undefined> {
  const db = await readDb();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export async function createUser(user: UserRecord): Promise<void> {
  await withDb(async (db) => {
    if (db.users.some((u) => u.email.toLowerCase() === user.email.toLowerCase())) {
      throw new Error("Email already registered");
    }
    const next = { ...db, users: [...db.users, user] };
    return { db: next, result: undefined };
  });
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const db = await readDb();
  return db.profiles[userId] ?? null;
}

export async function saveProfile(userId: string, profile: Profile): Promise<void> {
  await withDb(async (db) => {
    const next = {
      ...db,
      profiles: { ...db.profiles, [userId]: profile },
    };
    return { db: next, result: undefined };
  });
}

export async function listProfessorPosts(): Promise<ProfessorPost[]> {
  const db = await readDb();
  return [...db.professorPosts].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function addProfessorPost(post: ProfessorPost): Promise<void> {
  await withDb(async (db) => {
    const next = { ...db, professorPosts: [...db.professorPosts, post] };
    return { db: next, result: undefined };
  });
}

export async function listApplications(userId: string): Promise<ApplicationEntry[]> {
  const db = await readDb();
  return db.applications
    .filter((a) => a.userId === userId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function addApplication(entry: ApplicationEntry): Promise<void> {
  await withDb(async (db) => {
    const next = { ...db, applications: [...db.applications, entry] };
    return { db: next, result: undefined };
  });
}

export async function updateApplication(
  userId: string,
  id: string,
  patch: Partial<Pick<ApplicationEntry, "status" | "notes" | "date" | "title" | "company">>,
): Promise<ApplicationEntry | null> {
  return withDb(async (db) => {
    const idx = db.applications.findIndex((a) => a.id === id && a.userId === userId);
    if (idx === -1) return { db, result: null };
    const updated = { ...db.applications[idx], ...patch };
    const apps = [...db.applications];
    apps[idx] = updated as ApplicationEntry;
    return { db: { ...db, applications: apps }, result: updated as ApplicationEntry };
  });
}
