import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ElectionForm } from "../_components/ElectionForm";
import { StatusControls } from "../_components/StatusControls";
import { DeleteElectionButton } from "../_components/DeleteElectionButton";
import { AddPositionForm } from "../_components/AddPositionForm";
import { DeletePositionButton } from "../_components/DeletePositionButton";
import { AddCandidateForm } from "../_components/AddCandidateForm";
import { DeleteCandidateButton } from "../_components/DeleteCandidateButton";
import { updateElection } from "@/app/actions/elections";

type Props = { params: Promise<{ id: string }> };

export default async function ElectionDetailPage({ params }: Props) {
  const { id } = await params;

  const election = await db.election.findUnique({
    where: { id },
    include: {
      positions: {
        orderBy: { order: "asc" },
        include: { candidates: { orderBy: { createdAt: "asc" } } },
      },
    },
  });

  if (!election) notFound();

  const boundUpdateElection = updateElection.bind(null, id);
  const isLocked = election.status === "OPEN" || election.status === "CLOSED";

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link href="/admin/elections" className="hover:text-gray-700">
            Elections
          </Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">{election.name}</span>
        </div>

        <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{election.name}</h1>
          <div className="flex items-center gap-2">
            <Link
              href={`/admin/elections/${id}/voters`}
              className="text-sm px-3 py-1.5 rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Manage Voters
            </Link>
            <DeleteElectionButton electionId={id} />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-gray-700 mb-3">Voting window</h2>
            <StatusControls electionId={id} status={election.status} />
          </div>

          <hr className="border-gray-100" />

          <div>
            <h2 className="text-sm font-semibold text-gray-700 mb-3">Election details</h2>
            {isLocked && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-3 py-2 mb-3">
                Election is {election.status.toLowerCase()} — details are read-only.
              </p>
            )}
            {isLocked ? (
              <dl className="space-y-2 text-sm text-gray-700">
                <div>
                  <dt className="font-medium text-gray-500 text-xs uppercase tracking-wide">Name</dt>
                  <dd>{election.name}</dd>
                </div>
                {election.description && (
                  <div>
                    <dt className="font-medium text-gray-500 text-xs uppercase tracking-wide">Description</dt>
                    <dd>{election.description}</dd>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="font-medium text-gray-500 text-xs uppercase tracking-wide">Opens</dt>
                    <dd>{election.startAt.toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-gray-500 text-xs uppercase tracking-wide">Closes</dt>
                    <dd>{election.endAt.toLocaleString()}</dd>
                  </div>
                </div>
              </dl>
            ) : (
              <ElectionForm
                action={boundUpdateElection}
                defaultValues={{
                  name: election.name,
                  description: election.description,
                  startAt: election.startAt,
                  endAt: election.endAt,
                }}
                submitLabel="Save changes"
              />
            )}
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Positions &amp; candidates</h2>
          <span className="text-sm text-gray-500">
            {election.positions.length} position{election.positions.length !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="space-y-4">
          {election.positions.map((position) => (
            <div key={position.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
                <span className="font-medium text-gray-900 text-sm">{position.name}</span>
                <DeletePositionButton electionId={id} positionId={position.id} />
              </div>

              <div className="p-4 space-y-3">
                {position.candidates.length === 0 ? (
                  <p className="text-xs text-gray-400">No candidates yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {position.candidates.map((c) => (
                      <li
                        key={c.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-2">
                          {c.photoUrl ? (
                            <img
                              src={c.photoUrl}
                              alt={c.name}
                              className="w-7 h-7 rounded-full object-cover border border-gray-200"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-xs text-gray-500 font-medium">
                              {c.name[0]}
                            </div>
                          )}
                          <span className="text-gray-900 font-medium">{c.name}</span>
                          <span className="text-gray-400 text-xs">{c.class}</span>
                        </div>
                        <DeleteCandidateButton electionId={id} candidateId={c.id} />
                      </li>
                    ))}
                  </ul>
                )}

                <div className="pt-2 border-t border-gray-100">
                  <AddCandidateForm electionId={id} positionId={position.id} />
                </div>
              </div>
            </div>
          ))}

          <div className="bg-white border border-dashed border-gray-300 rounded-lg p-4">
            <p className="text-xs font-medium text-gray-500 mb-2">Add position</p>
            <AddPositionForm electionId={id} />
          </div>
        </div>
      </div>
    </div>
  );
}
