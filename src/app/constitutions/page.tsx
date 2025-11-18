import Link from 'next/link'

export default function ConstitutionsPage() {
  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Constitutions
            </h1>
            <p className="text-gray-600">
              Manage your community's constitutional documents
            </p>
          </div>
          <Link
            href="/"
            className="px-4 py-2 text-blue-600 hover:text-blue-700"
          >
            ← Back to Home
          </Link>
        </div>

        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <p className="text-gray-600 mb-6">
            This page would list all constitutions for a community.
            Connect to a community to get started.
          </p>
          <Link
            href="/demo"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Try Demo
          </Link>
        </div>
      </div>
    </main>
  )
}
