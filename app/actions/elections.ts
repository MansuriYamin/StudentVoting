"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/admin-session";
import type { ElectionStatus } from "@/app/generated/prisma/client";

export type ElectionFormState = { error: string } | { error: null } | undefined;

function parseElectionForm(formData: FormData) {
  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;
  const startAt = formData.get("startAt") as string;
  const endAt = formData.get("endAt") as string;
  return { name, description, startAt, endAt };
}

function validateElectionForm(name: string, startAt: string, endAt: string): string | null {
  if (!name || !startAt || !endAt) return "Name, start date, and end date are required.";
  if (new Date(startAt) >= new Date(endAt)) return "End date must be after start date.";
  return null;
}

export async function createElection(
  _prev: ElectionFormState,
  formData: FormData
): Promise<ElectionFormState> {
  const session = await requireAdminSession();
  const { name, description, startAt, endAt } = parseElectionForm(formData);
  const err = validateElectionForm(name, startAt, endAt);
  if (err) return { error: err };

  const election = await db.election.create({
    data: { name, description, startAt: new Date(startAt), endAt: new Date(endAt) },
  });

  await db.auditLog.create({
    data: {
      actorId: session.adminId,
      actorEmail: session.email,
      action: "ELECTION_CREATE",
      target: election.id,
      metadata: { name },
    },
  });

  revalidatePath("/admin/elections");
  redirect(`/admin/elections/${election.id}`);
}

export async function updateElection(
  id: string,
  _prev: ElectionFormState,
  formData: FormData
): Promise<ElectionFormState> {
  const session = await requireAdminSession();
  const { name, description, startAt, endAt } = parseElectionForm(formData);
  const err = validateElectionForm(name, startAt, endAt);
  if (err) return { error: err };

  await db.election.update({
    where: { id },
    data: { name, description, startAt: new Date(startAt), endAt: new Date(endAt) },
  });

  await db.auditLog.create({
    data: {
      actorId: session.adminId,
      actorEmail: session.email,
      action: "ELECTION_UPDATE",
      target: id,
      metadata: { name },
    },
  });

  revalidatePath(`/admin/elections/${id}`);
  revalidatePath("/admin/elections");
  return { error: null };
}

export async function deleteElection(id: string): Promise<void> {
  const session = await requireAdminSession();

  const election = await db.election.findUnique({ where: { id } });
  if (!election) return;
  if (election.status === "OPEN") throw new Error("Cannot delete an open election.");

  await db.election.delete({ where: { id } });

  await db.auditLog.create({
    data: {
      actorId: session.adminId,
      actorEmail: session.email,
      action: "ELECTION_DELETE",
      target: id,
      metadata: { name: election.name },
    },
  });

  revalidatePath("/admin/elections");
  redirect("/admin/elections");
}

export async function setElectionStatus(id: string, status: ElectionStatus): Promise<void> {
  const session = await requireAdminSession();

  await db.election.update({ where: { id }, data: { status } });

  await db.auditLog.create({
    data: {
      actorId: session.adminId,
      actorEmail: session.email,
      action: "ELECTION_STATUS_CHANGE",
      target: id,
      metadata: { status },
    },
  });

  revalidatePath(`/admin/elections/${id}`);
  revalidatePath("/admin/elections");
}
