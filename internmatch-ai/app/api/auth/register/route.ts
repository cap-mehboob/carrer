import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { COOKIE, cookieOptions, signSession } from "@/lib/auth";
import { createUser, findUserByEmail } from "@/lib/database";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim();
    const password = String(body.password ?? "");
    const name = String(body.name ?? "").trim();
    if (!email || !password || !name) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const id = randomUUID();
    await createUser({
      id,
      email,
      passwordHash,
      name,
      createdAt: new Date().toISOString(),
    });
    const token = await signSession({ sub: id, email, name });
    const res = NextResponse.json({ ok: true, user: { id, email, name } });
    res.cookies.set(COOKIE, token, {
      ...cookieOptions,
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
