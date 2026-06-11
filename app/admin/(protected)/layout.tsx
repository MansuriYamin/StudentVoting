import Link from "next/link";
import { requireAdminSession } from "@/lib/admin-session";
import { adminLogout } from "@/app/actions/admin-auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="font-semibold text-gray-900 text-sm">
              Admin
            </Link>
            <nav className="flex items-center gap-4 text-sm text-gray-600">
              <Link href="/admin/elections" className="hover:text-gray-900">
                Elections
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span>
              {session.email}{" "}
              <span className="text-xs text-gray-400">({session.role})</span>
            </span>
            <form action={adminLogout}>
              <button
                type="submit"
                className="text-red-600 hover:text-red-800 font-medium"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
