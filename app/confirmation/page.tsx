import Link from "next/link";

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">Vote Submitted!</h1>
          <p className="text-gray-500 mb-8">
            Your vote has been recorded successfully. Thank you for participating.
          </p>

          {code && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-8">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Confirmation Code</p>
              <p className="text-2xl font-mono font-bold tracking-widest text-gray-900">{code}</p>
              <p className="text-xs text-gray-400 mt-1">Keep this code for your reference</p>
            </div>
          )}

          <Link
            href="/"
            className="block w-full py-3 px-6 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-xl transition-colors"
          >
            Done
          </Link>
        </div>
      </div>
    </div>
  );
}
