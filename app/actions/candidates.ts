"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/admin-session";

export type CandidateFormState = { error: string } | { error: null } | undefined;

export async function createCandidate(
  electionId: string,
  positionId: string,
  _prev: CandidateFormState,
  formData: FormData
): Promise<CandidateFormState> {
  const session = await requireAdminSession();
  const name = (formData.get("name") as string)?.trim();
  const cls = (formData.get("class") as string)?.trim();
  const photoUrl = (formData.get("photoUrl") as string)?.trim() || null;

  if (!name || !cls) return { error: "Name and class are required." };

  await db.candidate.create({
    data: { positionId, name, class: cls, photoUrl },
  });

  await db.auditLog.create({
    data: {
      actorId: session.adminId,
      actorEmail: session.email,
      action: "CANDIDATE_CREATE",
      target: positionId,
      metadata: { name, class: cls },
    },
  });

  revalidatePath(`/admin/elections/${electionId}`);
  return { error: null };
}

export async function deleteCandidate(electionId: string, candidateId: string): Promise<void> {
  const session = await requireAdminSession();

  await db.candidate.delete({ where: { id: candidateId } });

  await db.auditLog.create({
    data: {
      actorId: session.adminId,
      actorEmail: session.email,
      action: "CANDIDATE_DELETE",
      target: candidateId,
    },
  });

  revalidatePath(`/admin/elections/${electionId}`);
}
