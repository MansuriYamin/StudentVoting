import Link from "next/link";
import { ElectionForm } from "../_components/ElectionForm";
import { createElection } from "@/app/actions/elections";

export default function NewElectionPage() {
  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/admin/elections" className="hover:text-gray-700">
          Elections
        </Link>
        <span>/</span>
        <span className="text-gray-900">New election</span>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create election</h1>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <ElectionForm action={createElection} submitLabel="Create election" />
      </div>
    </div>
  );
}
