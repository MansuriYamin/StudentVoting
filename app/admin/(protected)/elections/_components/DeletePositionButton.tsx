"use client";

import { useTransition } from "react";
import { deletePosition } from "@/app/actions/positions";

type Props = { electionId: string; positionId: string };

export function DeletePositionButton({ electionId, positionId }: Props) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!confirm("Delete this position and all its candidates?")) return;
    startTransition(() => deletePosition(electionId, positionId));
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className="text-xs text-red-500 hover:text-red-700 font-medium disabled:opacity-50"
    >
      {isPending ? "…" : "Delete"}
    </button>
  );
}
