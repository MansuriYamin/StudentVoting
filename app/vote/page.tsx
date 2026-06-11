import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import BallotForm from "./_components/BallotForm";

export default async function VotePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const cookieStore = await cookies();
  const session = cookieStore.get("voter_session")?.value;

  if (!session) {
    redirect("/?error=session_expired");
  }

  const [, electionId] = session.split("|");

  const election = await db.election.findUnique({
    where: { id: electionId },
    include: {
      positions: {
        orderBy: { order: "asc" },
        include: {
          candidates: { orderBy: { name: "asc" } },
        },
      },
    },
  });

  if (!election || election.status !== "OPEN") {
    redirect("/?error=no_election");
  }

  const { error } = await searchParams;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{election.name}</h1>
          {election.description && (
            <p className="text-gray-500 mt-1">{election.description}</p>
          )}
        </div>

        {error === "incomplete" && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            Please select a candidate for every position before submitting.
          </div>
        )}

        <BallotForm positions={election.positions} />
      </div>
    </div>
  );
}
