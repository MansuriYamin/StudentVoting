import Link from "next/link";
import { requireAdminSession } from "@/lib/admin-session";
import { db } from "@/lib/db";

export default async function AdminDashboardPage() {
  const session = await requireAdminSession();
  const electionCount = await db.election.count();

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Dashboard</h1>
      <p className="text-gray-500 text-sm mb-8">Welcome back, {session.email}.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link
          href="/admin/elections"
          className="bg-white border border-gray-200 rounded-lg p-5 hover:border-blue-300 hover:shadow-sm transition-all"
        >
          <p className="text-3xl font-bold text-gray-900">{electionCount}</p>
          <p className="text-sm text-gray-500 mt-1">
            Election{electionCount !== 1 ? "s" : ""}
          </p>
          <p className="text-xs text-blue-600 mt-3 font-medium">Manage →</p>
        </Link>
      </div>
    </div>
  );
}
