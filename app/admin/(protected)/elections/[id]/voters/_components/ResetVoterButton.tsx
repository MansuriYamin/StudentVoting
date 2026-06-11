"use client";

import { useTransition } from "react";
import { resetVoterStatus } from "@/app/actions/voters";

export default function ResetVoterButton({
  voterId,
  electionId,
}: {
  voterId: string;
  electionId: string;
}) {
  const [isPending, startTransition] = useTransition();

  function handleReset() {
    if (!confirm("Reset this voter's status? They will be able to vote again.")) return;
    startTransition(() => resetVoterStatus(voterId, electionId));
  }

  return (
    <button
      onClick={handleReset}
      disabled={isPending}
      className="text-xs text-orange-600 hover:text-orange-800 font-medium disabled:opacity-50"
    >
      {isPending ? "Resetting…" : "Reset"}
    </button>
  );
}
