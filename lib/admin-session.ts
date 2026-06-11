import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

export type AdminSessionPayload = {
  adminId: string;
  email: string;
  role: "ADMIN" | "SUPER_ADMIN";
  expiresAt: string;
};

const SECRET = new TextEncoder().encode(process.env.ADMIN_SESSION_SECRET);
const COOKIE = "admin_session";

export async function encryptAdminSession(payload: AdminSessionPayload) {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(SECRET);
}

export async function decryptAdminSession(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET, {
      algorithms: ["HS256"],
    });
    return payload as unknown as AdminSessionPayload;
  } catch {
    return null;
  }
}

export async function createAdminSession(payload: AdminSessionPayload) {
  const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);
  const token = await encryptAdminSession({
    ...payload,
    expiresAt: expiresAt.toISOString(),
  });
  const cookieStore = await cookies();
  cookieStore.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    sameSite: "lax",
    path: "/",
  });
}

export async function deleteAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE);
}

export const getAdminSession = cache(async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE)?.value;
  return decryptAdminSession(token);
});

export async function requireAdminSession() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function requireSuperAdminSession() {
  const session = await requireAdminSession();
  if (session.role !== "SUPER_ADMIN") redirect("/admin");
  return session;
}
