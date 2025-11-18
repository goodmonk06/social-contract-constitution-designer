import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen p-8 bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Social Contract Constitution Designer
          </h1>
          <p className="text-xl text-gray-600">
            Design, manage, and evolve your community's constitution with AI assistance
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
            <h2 className="text-2xl font-semibold mb-4 text-gray-900">
              Constitution Management
            </h2>
            <p className="text-gray-700 mb-6">
              Create, version, and manage your community's constitutional documents
              with structured sections and full version control.
            </p>
            <Link
              href="/constitutions"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Manage Constitutions
            </Link>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
            <h2 className="text-2xl font-semibold mb-4 text-gray-900">
              Change Proposals
            </h2>
            <p className="text-gray-700 mb-6">
              Propose, review, and implement changes to your constitution through
              a structured workflow with diff tracking.
            </p>
            <Link
              href="/proposals"
              className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
            >
              View Proposals
            </Link>
          </div>
        </div>

        <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
          <h2 className="text-2xl font-semibold mb-4 text-gray-900">Features</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-semibold text-lg mb-2 text-gray-800">
                Version Control
              </h3>
              <p className="text-gray-600">
                Track all changes with full version history, activation, and deprecation support
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2 text-gray-800">
                Change Workflow
              </h3>
              <p className="text-gray-600">
                Propose changes with diffs, get reviews, and apply approved modifications
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2 text-gray-800">
                AI Assistance
              </h3>
              <p className="text-gray-600">
                Generate drafts, suggest improvements, and get alternative wording with AI
              </p>
            </div>
          </div>
        </div>

        <footer className="mt-12 text-center text-gray-600">
          <p>
            Part of the AI Council Governance Engine ecosystem
          </p>
        </footer>
      </div>
    </main>
  )
}
