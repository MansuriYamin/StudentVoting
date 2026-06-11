import { jwtVerify } from "jose";

export type AdminSessionPayload = {
  adminId: string;
  email: string;
  role: "ADMIN" | "SUPER_ADMIN";
  expiresAt: string;
};

const SECRET = new TextEncoder().encode(process.env.ADMIN_SESSION_SECRET);

export async function decryptAdminSessionEdge(token: string | undefined) {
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
