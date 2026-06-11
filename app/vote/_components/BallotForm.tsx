"use client";

import { useState } from "react";
import { submitVote } from "@/app/actions/vote";

type Candidate = {
  id: string;
  name: string;
  class: string;
  photoUrl: string | null;
};

type Position = {
  id: string;
  name: string;
  candidates: Candidate[];
};

export default function BallotForm({ positions }: { positions: Position[] }) {
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [showConfirm, setShowConfirm] = useState(false);
  const [pending, setPending] = useState(false);

  const allSelected = positions.every((p) => selections[p.id]);

  function handleSelect(positionId: string, candidateId: string) {
    setSelections((prev) => ({ ...prev, [positionId]: candidateId }));
  }

  async function handleConfirmedSubmit() {
    setPending(true);
    const formData = new FormData();
    for (const [positionId, candidateId] of Object.entries(selections)) {
      formData.set(`position_${positionId}`, candidateId);
    }
    await submitVote(formData);
  }

  return (
    <>
      <div className="space-y-6">
        {positions.map((position) => (
          <div key={position.id} className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-100">
              {position.name}
            </h2>
            <div className="grid gap-3">
              {position.candidates.map((candidate) => {
                const selected = selections[position.id] === candidate.id;
                return (
                  <label
                    key={candidate.id}
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selected
                        ? "border-indigo-500 bg-indigo-50"
                        : "border-gray-200 hover:border-indigo-300 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`position_${position.id}`}
                      value={candidate.id}
                      checked={selected}
                      onChange={() => handleSelect(position.id, candidate.id)}
                      className="sr-only"
                    />
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${
                        selected ? "border-indigo-500 bg-indigo-500" : "border-gray-300"
                      }`}
                    >
                      {selected && (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </div>
                    {candidate.photoUrl ? (
                      <img
                        src={candidate.photoUrl}
                        alt={candidate.name}
                        className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-indigo-600 font-semibold text-sm">
                          {candidate.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-900">{candidate.name}</p>
                      <p className="text-sm text-gray-500">{candidate.class}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        ))}

        <button
          type="button"
          disabled={!allSelected}
          onClick={() => setShowConfirm(true)}
          className={`w-full py-4 rounded-xl font-semibold text-lg transition-colors ${
            allSelected
              ? "bg-indigo-600 hover:bg-indigo-700 text-white"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
        >
          {allSelected
            ? "Review & Submit Ballot"
            : `Select a candidate for all ${positions.length} position${positions.length > 1 ? "s" : ""}`}
        </button>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Confirm Your Vote</h2>
            <p className="text-gray-500 text-sm mb-6">
              Please review your selections. This cannot be undone.
            </p>

            <div className="space-y-3 mb-8">
              {positions.map((position) => {
                const candidate = position.candidates.find(
                  (c) => c.id === selections[position.id]
                );
                return (
                  <div key={position.id} className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-500">{position.name}</span>
                    <span className="font-medium text-gray-900">{candidate?.name}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                disabled={pending}
                className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Go Back
              </button>
              <button
                type="button"
                onClick={handleConfirmedSubmit}
                disabled={pending}
                className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors disabled:opacity-70"
              >
                {pending ? "Submitting…" : "Submit Vote"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
