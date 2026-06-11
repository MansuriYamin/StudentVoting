"use client";

import { useTransition } from "react";
import { deleteCandidate } from "@/app/actions/candidates";

type Props = { electionId: string; candidateId: string };

export function DeleteCandidateButton({ electionId, candidateId }: Props) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!confirm("Remove this candidate?")) return;
    startTransition(() => deleteCandidate(electionId, candidateId));
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className="text-xs text-red-500 hover:text-red-700 disabled:opacity-50"
    >
      {isPending ? "…" : "Remove"}
    </button>
  );
}
