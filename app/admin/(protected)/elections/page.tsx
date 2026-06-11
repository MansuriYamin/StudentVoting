import Link from "next/link";
import { db } from "@/lib/db";

const STATUS_BADGE: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-600",
  OPEN: "bg-green-100 text-green-800",
  PAUSED: "bg-yellow-100 text-yellow-800",
  CLOSED: "bg-red-100 text-red-800",
};

export default async function ElectionsPage() {
  const elections = await db.election.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { positions: true, voters: true, votes: true } } },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Elections</h1>
        <Link
          href="/admin/elections/new"
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-md transition-colors"
        >
          New election
        </Link>
      </div>

      {elections.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg font-medium">No elections yet</p>
          <p className="text-sm mt-1">Create your first election to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {elections.map((e) => (
            <Link
              key={e.id}
              href={`/admin/elections/${e.id}`}
              className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-5 py-4 hover:border-blue-300 hover:shadow-sm transition-all"
            >
              <div>
                <p className="font-medium text-gray-900">{e.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {e._count.positions} position{e._count.positions !== 1 ? "s" : ""} ·{" "}
                  {e._count.voters} voter{e._count.voters !== 1 ? "s" : ""} ·{" "}
                  {e._count.votes} vote{e._count.votes !== 1 ? "s" : ""}
                </p>
              </div>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[e.status]}`}
              >
                {e.status}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
