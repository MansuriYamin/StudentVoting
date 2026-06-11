"use client";

import { useTransition } from "react";
import { deleteElection } from "@/app/actions/elections";

export function DeleteElectionButton({ electionId }: { electionId: string }) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!confirm("Delete this election and all its positions, candidates, and votes? This cannot be undone.")) return;
    startTransition(() => deleteElection(electionId));
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className="text-sm text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
    >
      {isPending ? "Deleting…" : "Delete election"}
    </button>
  );
}
