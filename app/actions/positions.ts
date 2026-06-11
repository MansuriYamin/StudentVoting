"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/admin-session";

export type PositionFormState = { error: string } | { error: null } | undefined;

export async function createPosition(
  electionId: string,
  _prev: PositionFormState,
  formData: FormData
): Promise<PositionFormState> {
  const session = await requireAdminSession();
  const name = (formData.get("name") as string)?.trim();
  if (!name) return { error: "Position name is required." };

  const count = await db.position.count({ where: { electionId } });

  await db.position.create({
    data: { electionId, name, order: count },
  });

  await db.auditLog.create({
    data: {
      actorId: session.adminId,
      actorEmail: session.email,
      action: "POSITION_CREATE",
      target: electionId,
      metadata: { name },
    },
  });

  revalidatePath(`/admin/elections/${electionId}`);
  return { error: null };
}

export async function deletePosition(electionId: string, positionId: string): Promise<void> {
  const session = await requireAdminSession();

  await db.position.delete({ where: { id: positionId } });

  await db.auditLog.create({
    data: {
      actorId: session.adminId,
      actorEmail: session.email,
      action: "POSITION_DELETE",
      target: positionId,
    },
  });

  revalidatePath(`/admin/elections/${electionId}`);
}
