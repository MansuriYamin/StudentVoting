"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import type { Prisma } from "@/app/generated/prisma/client";

export async function verifyVoter(formData: FormData) {
  const votingId = (formData.get("votingId") as string)?.trim().toUpperCase();

  if (!votingId) {
    redirect("/?error=required");
  }

  const election = await db.election.findFirst({
    where: { status: "OPEN" },
    orderBy: { startAt: "desc" },
  });

  if (!election) {
    redirect("/?error=no_election");
  }

  const voter = await db.voter.findUnique({
    where: { electionId_votingId: { electionId: election.id, votingId } },
  });

  if (!voter) {
    redirect("/?error=not_found");
  }

  if (voter.hasVoted) {
    redirect("/?error=already_voted");
  }

  const cookieStore = await cookies();
  cookieStore.set("voter_session", `${voter.id}|${election.id}`, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: 60 * 15, // 15 minutes
    path: "/",
  });

  redirect("/vote");
}

export async function submitVote(formData: FormData) {
  const cookieStore = await cookies();
  const session = cookieStore.get("voter_session")?.value;

  if (!session) {
    redirect("/?error=session_expired");
  }

  const [voterId, electionId] = session.split("|");

  const positions = await db.position.findMany({
    where: { electionId },
    select: { id: true },
  });

  const selections: { positionId: string; candidateId: string }[] = [];

  for (const position of positions) {
    const candidateId = formData.get(`position_${position.id}`) as string;
    if (!candidateId) {
      redirect("/vote?error=incomplete");
    }
    selections.push({ positionId: position.id, candidateId });
  }

  await db.$transaction(async (tx: Prisma.TransactionClient) => {
    const voter = await tx.voter.findUnique({ where: { id: voterId } });
    if (!voter || voter.hasVoted) throw new Error("already_voted");

    await tx.vote.createMany({
      data: selections.map(({ positionId, candidateId }) => ({
        electionId,
        positionId,
        candidateId,
      })),
    });

    await tx.voter.update({
      where: { id: voterId },
      data: { hasVoted: true, votedAt: new Date() },
    });
  });

  cookieStore.delete("voter_session");

  const code = generateCode();
  redirect(`/confirmation?code=${code}`);
}

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 8 }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length))
  ).join("");
}
