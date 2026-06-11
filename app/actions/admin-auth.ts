"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import {
  createAdminSession,
  deleteAdminSession,
  requireAdminSession,
} from "@/lib/admin-session";

export type LoginState =
  | { error: string }
  | { error: null }
  | undefined;

export async function adminLogin(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const admin = await db.adminUser.findUnique({ where: { email } });

  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    return { error: "Invalid email or password." };
  }

  await createAdminSession({
    adminId: admin.id,
    email: admin.email,
    role: admin.role,
    expiresAt: "",
  });

  await db.auditLog.create({
    data: {
      actorId: admin.id,
      actorEmail: admin.email,
      action: "ADMIN_LOGIN",
    },
  });

  redirect("/admin");
}

export async function adminLogout() {
  const session = await requireAdminSession();
  await db.auditLog.create({
    data: {
      actorId: session.adminId,
      actorEmail: session.email,
      action: "ADMIN_LOGOUT",
    },
  });
  await deleteAdminSession();
  redirect("/admin/login");
}
