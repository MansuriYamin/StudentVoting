import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/admin-session";
import CsvUpload from "./_components/CsvUpload";
import VoterFilters from "./_components/VoterFilters";
import ResetVoterButton from "./_components/ResetVoterButton";

export default async function VotersPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ search?: string; classFilter?: string; statusFilter?: string }>;
}) {
  await requireAdminSession();
  const { id } = await params;
  const { search = "", classFilter = "", statusFilter = "" } = await searchParams;

  const election = await db.election.findUnique({ where: { id } });
  if (!election) notFound();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = { electionId: id };
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { votingId: { contains: search, mode: "insensitive" } },
    ];
  }
  if (classFilter) where.class = { equals: classFilter, mode: "insensitive" };
  if (statusFilter === "voted") where.hasVoted = true;
  if (statusFilter === "not_voted") where.hasVoted = false;

  const [voters, allClasses, totalCount, votedCount] = await Promise.all([
    db.voter.findMany({ where, orderBy: [{ class: "asc" }, { name: "asc" }] }),
    db.voter
      .findMany({ where: { electionId: id }, select: { class: true }, distinct: ["class"] })
      .then((rows) => rows.map((r) => r.class).sort()),
    db.voter.count({ where: { electionId: id } }),
    db.voter.count({ where: { electionId: id, hasVoted: true } }),
  ]);

  const turnout = totalCount > 0 ? Math.round((votedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href={`/admin/elections/${id}`}
            className="text-xs text-gray-500 hover:text-gray-700 mb-1 block"
          >
            ← {election.name}
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Voter Roster</h1>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-gray-900">{totalCount}</p>
          <p className="text-xs text-gray-500 mt-0.5">Total voters</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-green-700">{votedCount}</p>
          <p className="text-xs text-gray-500 mt-0.5">Voted</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-blue-700">{turnout}%</p>
          <p className="text-xs text-gray-500 mt-0.5">Turnout</p>
        </div>
      </div>

      <CsvUpload electionId={id} />

      {/* Voter list */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-gray-900">
            Voters {voters.length !== totalCount && `(${voters.length} of ${totalCount})`}
          </h2>
          <VoterFilters
            search={search}
            classFilter={classFilter}
            statusFilter={statusFilter}
            classes={allClasses}
          />
        </div>

        {voters.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-gray-400">
            {totalCount === 0 ? "No voters imported yet." : "No voters match the current filters."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {["Voting ID", "Name", "Class", "Status", "Voted At", ""].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wide"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {voters.map((voter) => (
                  <tr key={voter.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-mono text-xs text-gray-700">{voter.votingId}</td>
                    <td className="px-4 py-2.5 text-gray-900">{voter.name}</td>
                    <td className="px-4 py-2.5 text-gray-600">{voter.class}</td>
                    <td className="px-4 py-2.5">
                      {voter.hasVoted ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Voted
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                          Not voted
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-500">
                      {voter.votedAt
                        ? new Date(voter.votedAt).toLocaleString()
                        : "—"}
                    </td>
                    <td className="px-4 py-2.5">
                      {voter.hasVoted && (
                        <ResetVoterButton voterId={voter.id} electionId={id} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
