"use client";

import { useTransition } from "react";
import { setElectionStatus } from "@/app/actions/elections";
import type { ElectionStatus } from "@/app/generated/prisma/client";

type Props = {
  electionId: string;
  status: ElectionStatus;
};

const TRANSITIONS: Record<ElectionStatus, { label: string; next: ElectionStatus; className: string }[]> = {
  DRAFT: [{ label: "Open voting", next: "OPEN", className: "bg-green-600 hover:bg-green-700 text-white" }],
  OPEN: [
    { label: "Pause voting", next: "PAUSED", className: "bg-yellow-500 hover:bg-yellow-600 text-white" },
    { label: "Close voting", next: "CLOSED", className: "bg-red-600 hover:bg-red-700 text-white" },
  ],
  PAUSED: [
    { label: "Resume voting", next: "OPEN", className: "bg-green-600 hover:bg-green-700 text-white" },
    { label: "Close voting", next: "CLOSED", className: "bg-red-600 hover:bg-red-700 text-white" },
  ],
  CLOSED: [],
};

const STATUS_BADGE: Record<ElectionStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  OPEN: "bg-green-100 text-green-800",
  PAUSED: "bg-yellow-100 text-yellow-800",
  CLOSED: "bg-red-100 text-red-800",
};

export function StatusControls({ electionId, status }: Props) {
  const [isPending, startTransition] = useTransition();
  const actions = TRANSITIONS[status];

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[status]}`}>
        {status}
      </span>
      {actions.map(({ label, next, className }) => (
        <button
          key={next}
          disabled={isPending}
          onClick={() =>
            startTransition(() => setElectionStatus(electionId, next))
          }
          className={`text-sm font-medium px-3 py-1.5 rounded-md transition-colors disabled:opacity-50 ${className}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
