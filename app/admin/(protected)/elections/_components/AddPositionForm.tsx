"use client";

import { useActionState } from "react";
import { createPosition } from "@/app/actions/positions";
import type { PositionFormState } from "@/app/actions/positions";

export function AddPositionForm({ electionId }: { electionId: string }) {
  const boundAction = createPosition.bind(null, electionId);
  const [state, formAction, isPending] = useActionState<PositionFormState, FormData>(
    boundAction,
    undefined
  );

  return (
    <form action={formAction} className="flex gap-2 items-start">
      <div className="flex-1">
        <input
          name="name"
          type="text"
          required
          placeholder="Position name (e.g. President)"
          className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {state?.error && (
          <p className="text-xs text-red-600 mt-1">{state.error}</p>
        )}
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium px-3 py-1.5 rounded-md whitespace-nowrap transition-colors"
      >
        {isPending ? "Adding…" : "Add position"}
      </button>
    </form>
  );
}
