"use client";

import { useRef, useState, useTransition } from "react";
import Papa from "papaparse";
import { bulkUpsertVoters, type VoterRow } from "@/app/actions/voters";

export default function CsvUpload({ electionId }: { electionId: string }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<VoterRow[] | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [result, setResult] = useState<{ imported: number } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError(null);
    setPreview(null);
    setResult(null);

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete(results) {
        const rows: VoterRow[] = [];
        const errs: string[] = [];

        results.data.forEach((row, i) => {
          const votingId = (row["VotingID"] ?? row["votingid"] ?? row["voting_id"] ?? "").trim();
          const name = (row["Name"] ?? row["name"] ?? "").trim();
          const cls = (row["Class"] ?? row["class"] ?? "").trim();
          if (!votingId || !name || !cls) {
            errs.push(`Row ${i + 2}: missing fields`);
          } else {
            rows.push({ votingId, name, class: cls });
          }
        });

        if (errs.length) {
          setParseError(errs.slice(0, 5).join("; ") + (errs.length > 5 ? ` …+${errs.length - 5} more` : ""));
          return;
        }
        if (!rows.length) {
          setParseError("CSV has no valid rows.");
          return;
        }
        setPreview(rows);
      },
      error(err) {
        setParseError(err.message);
      },
    });
  }

  function handleImport() {
    if (!preview) return;
    startTransition(async () => {
      const res = await bulkUpsertVoters(electionId, preview);
      if (res.error) {
        setParseError(res.error);
      } else {
        setResult({ imported: res.imported });
        setPreview(null);
        if (fileRef.current) fileRef.current.value = "";
      }
    });
  }

  function handleCancel() {
    setPreview(null);
    setParseError(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-5">
      <h2 className="text-sm font-semibold text-gray-900 mb-3">Import Voter Roster (CSV)</h2>
      <p className="text-xs text-gray-500 mb-4">
        CSV must have columns: <code className="bg-gray-100 px-1 rounded">VotingID</code>,{" "}
        <code className="bg-gray-100 px-1 rounded">Name</code>,{" "}
        <code className="bg-gray-100 px-1 rounded">Class</code>
      </p>

      {result && (
        <div className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2">
          Imported {result.imported} voter{result.imported !== 1 ? "s" : ""} successfully.
        </div>
      )}

      {parseError && (
        <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
          {parseError}
        </div>
      )}

      {!preview ? (
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFile}
          className="text-sm text-gray-700 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
      ) : (
        <div>
          <p className="text-sm text-gray-700 mb-3">
            Preview: <strong>{preview.length}</strong> rows
          </p>
          <div className="max-h-56 overflow-y-auto border border-gray-200 rounded text-xs mb-4">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  {["VotingID", "Name", "Class"].map((h) => (
                    <th key={h} className="px-3 py-2 text-left font-medium text-gray-600">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {preview.slice(0, 50).map((row, i) => (
                  <tr key={i}>
                    <td className="px-3 py-1.5 text-gray-700">{row.votingId}</td>
                    <td className="px-3 py-1.5 text-gray-700">{row.name}</td>
                    <td className="px-3 py-1.5 text-gray-700">{row.class}</td>
                  </tr>
                ))}
                {preview.length > 50 && (
                  <tr>
                    <td colSpan={3} className="px-3 py-2 text-gray-400 text-center">
                      …{preview.length - 50} more rows
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleImport}
              disabled={isPending}
              className="px-4 py-1.5 text-sm font-medium bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isPending ? "Importing…" : `Import ${preview.length} rows`}
            </button>
            <button
              onClick={handleCancel}
              className="px-4 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
