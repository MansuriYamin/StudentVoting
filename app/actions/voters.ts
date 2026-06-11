"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/admin-session";

export type VoterRow = { votingId: string; name: string; class: string };

export async function bulkUpsertVoters(
  electionId: string,
  rows: VoterRow[]
): Promise<{ imported: number; error: string | null }> {
  const session = await requireAdminSession();

  if (!rows.length) return { imported: 0, error: "No rows provided." };

  // Validate all rows have required fields
  for (const row of rows) {
    if (!row.votingId?.trim() || !row.name?.trim() || !row.class?.trim()) {
      return { imported: 0, error: "All rows must have VotingID, Name, and Class." };
    }
  }

  const election = await db.election.findUnique({ where: { id: electionId } });
  if (!election) return { imported: 0, error: "Election not found." };

  await db.$transaction(
    rows.map((row) =>
      db.voter.upsert({
        where: { electionId_votingId: { electionId, votingId: row.votingId.trim() } },
        update: { name: row.name.trim(), class: row.class.trim() },
        create: {
          electionId,
          votingId: row.votingId.trim(),
          name: row.name.trim(),
          class: row.class.trim(),
        },
      })
    )
  );

  await db.auditLog.create({
    data: {
      actorId: session.adminId,
      actorEmail: session.email,
      action: "VOTER_ROSTER_IMPORT",
      target: electionId,
      metadata: { count: rows.length },
    },
  });

  revalidatePath(`/admin/elections/${electionId}/voters`);
  return { imported: rows.length, error: null };
}

export async function resetVoterStatus(voterId: string, electionId: string): Promise<void> {
  const session = await requireAdminSession();

  const voter = await db.voter.findUnique({ where: { id: voterId } });
  if (!voter) return;

  await db.voter.update({
    where: { id: voterId },
    data: { hasVoted: false, votedAt: null },
  });

  await db.auditLog.create({
    data: {
      actorId: session.adminId,
      actorEmail: session.email,
      action: "VOTER_STATUS_RESET",
      target: voterId,
      metadata: { votingId: voter.votingId, electionId },
    },
  });

  revalidatePath(`/admin/elections/${electionId}/voters`);
}

export async function getVoters(
  electionId: string,
  search?: string,
  classFilter?: string,
  statusFilter?: string
) {
  await requireAdminSession();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = { electionId };

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { votingId: { contains: search, mode: "insensitive" } },
    ];
  }
  if (classFilter) where.class = { equals: classFilter, mode: "insensitive" };
  if (statusFilter === "voted") where.hasVoted = true;
  if (statusFilter === "not_voted") where.hasVoted = false;

  return db.voter.findMany({ where, orderBy: [{ class: "asc" }, { name: "asc" }] });
}
