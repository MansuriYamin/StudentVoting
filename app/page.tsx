import { verifyVoter } from "@/app/actions/vote";

const ERROR_MESSAGES: Record<string, string> = {
  required: "Please enter your Voting ID.",
  not_found: "Voting ID not found. Please check and try again.",
  already_voted: "This Voting ID has already been used to vote.",
  no_election: "No election is currently open.",
  session_expired: "Your session expired. Please start again.",
  incomplete: "Please select a candidate for every position.",
};

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <VotingIdPage searchParams={searchParams} />
  );
}

async function VotingIdPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const errorMsg = error ? ERROR_MESSAGES[error] : null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Student Council Election</h1>
            <p className="text-gray-500 mt-1">Enter your Voting ID to begin</p>
          </div>

          {errorMsg && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {errorMsg}
            </div>
          )}

          <form action={verifyVoter} className="space-y-6">
            <div>
              <label htmlFor="votingId" className="block text-sm font-medium text-gray-700 mb-2">
                Voting ID
              </label>
              <input
                id="votingId"
                name="votingId"
                type="text"
                required
                autoFocus
                autoComplete="off"
                placeholder="e.g. STU-2024-001"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors text-lg"
            >
              Verify &amp; Proceed
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Having trouble? Contact your election administrator.
        </p>
      </div>
    </div>
  );
}
