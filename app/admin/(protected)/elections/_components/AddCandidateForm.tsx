"use client";

import { useActionState } from "react";
import { createCandidate } from "@/app/actions/candidates";
import type { CandidateFormState } from "@/app/actions/candidates";

type Props = { electionId: string; positionId: string };

export function AddCandidateForm({ electionId, positionId }: Props) {
  const boundAction = createCandidate.bind(null, electionId, positionId);
  const [state, formAction, isPending] = useActionState<CandidateFormState, FormData>(
    boundAction,
    undefined
  );

  return (
    <form action={formAction} className="space-y-2">
      <div className="flex gap-2 flex-wrap">
        <input
          name="name"
          type="text"
          required
          placeholder="Full name"
          className="flex-1 min-w-[140px] border border-gray-300 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          name="class"
          type="text"
          required
          placeholder="Class (e.g. 10A)"
          className="w-28 border border-gray-300 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          name="photoUrl"
          type="url"
          placeholder="Photo URL (optional)"
          className="flex-1 min-w-[140px] border border-gray-300 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={isPending}
          className="bg-gray-800 hover:bg-gray-900 disabled:opacity-50 text-white text-xs font-medium px-3 py-1.5 rounded-md whitespace-nowrap transition-colors"
        >
          {isPending ? "Adding…" : "Add candidate"}
        </button>
      </div>
      {state?.error && (
        <p className="text-xs text-red-600">{state.error}</p>
      )}
    </form>
  );
}
