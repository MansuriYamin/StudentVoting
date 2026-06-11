"use client";

import { useRouter, usePathname } from "next/navigation";
import { useTransition } from "react";

export default function VoterFilters({
  search,
  classFilter,
  statusFilter,
  classes,
}: {
  search: string;
  classFilter: string;
  statusFilter: string;
  classes: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  function update(params: Record<string, string>) {
    const sp = new URLSearchParams({ search, classFilter, statusFilter, ...params });
    // Remove empty params
    for (const [k, v] of [...sp.entries()]) if (!v) sp.delete(k);
    startTransition(() => router.replace(`${pathname}?${sp.toString()}`));
  }

  return (
    <div className="flex flex-wrap gap-3 items-center">
      <input
        type="search"
        placeholder="Search name or ID…"
        defaultValue={search}
        onChange={(e) => update({ search: e.target.value })}
        className="border border-gray-300 rounded px-3 py-1.5 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <select
        defaultValue={classFilter}
        onChange={(e) => update({ classFilter: e.target.value })}
        className="border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">All classes</option>
        {classes.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select
        defaultValue={statusFilter}
        onChange={(e) => update({ statusFilter: e.target.value })}
        className="border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">All statuses</option>
        <option value="voted">Voted</option>
        <option value="not_voted">Not voted</option>
      </select>
    </div>
  );
}
