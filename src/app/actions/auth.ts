"use server";

import { cookies } from "next/headers";
import type { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";

import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "auth_token";
const JWT_EXPIRY_DAYS = 7;

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function setAuthCookie(params: { userId: string; email: string }) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Missing JWT_SECRET environment variable");
  }

  const token = await new SignJWT({ userId: params.userId, email: params.email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${JWT_EXPIRY_DAYS}d`)
    .sign(new TextEncoder().encode(secret));

  const expires = new Date(Date.now() + JWT_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function signUp(input: {
  email: string;
  password: string;
  name?: string;
}): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const email = (input.email ?? "").trim().toLowerCase();
    const password = input.password ?? "";
    const name = (input.name ?? "").trim() || null;

    if (!email || !isValidEmail(email)) {
      return { success: false, error: "Email is required" };
    }
    if (!password || password.length < 6) {
      return { success: false, error: "Password must be at least 6 characters" };
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return { success: false, error: "User already exists" };
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: name ?? undefined,
      },
      select: { id: true, email: true },
    });

    await setAuthCookie({ userId: user.id, email: user.email });

    return { success: true };
  } catch {
    return { success: false, error: "Unable to sign up" };
  }
}

export async function signIn(input: {
  email: string;
  password: string;
}): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const email = (input.email ?? "").trim().toLowerCase();
    const password = input.password ?? "";

    if (!email || !password) {
      return { success: false, error: "Invalid credentials" };
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return { success: false, error: "Invalid credentials" };
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      return { success: false, error: "Invalid credentials" };
    }

    await setAuthCookie({ userId: user.id, email: user.email });

    return { success: true };
  } catch {
    return { success: false, error: "Invalid credentials" };
  }
}

