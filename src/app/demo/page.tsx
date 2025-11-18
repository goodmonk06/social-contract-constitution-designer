'use client'

import { useState, useEffect } from 'react'
import useSWR from 'swr'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ConstitutionDocumentWithSections, ChangeProposalWithRelations } from '@/types'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function DemoPage() {
  const communityId = 'demo-community'

  const { data: constitutions, error: constitutionsError } = useSWR<ConstitutionDocumentWithSections[]>(
    `/api/constitutions?communityId=${communityId}`,
    fetcher
  )

  const { data: proposals, error: proposalsError } = useSWR<ChangeProposalWithRelations[]>(
    constitutions && constitutions.length > 0
      ? `/api/proposals?documentId=${constitutions.find(c => c.status === 'ACTIVE')?.id}`
      : null,
    fetcher
  )

  const [selectedConstitution, setSelectedConstitution] = useState<ConstitutionDocumentWithSections | null>(null)
  const [selectedProposal, setSelectedProposal] = useState<ChangeProposalWithRelations | null>(null)

  useEffect(() => {
    if (constitutions && constitutions.length > 0 && !selectedConstitution) {
      const active = constitutions.find(c => c.status === 'ACTIVE')
      setSelectedConstitution(active || constitutions[0])
    }
  }, [constitutions, selectedConstitution])

  if (constitutionsError) {
    return (
      <div className="min-h-screen p-8 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h2 className="text-red-800 font-semibold mb-2">Error Loading Data</h2>
            <p className="text-red-600">Please ensure the database is running and seeded:</p>
            <pre className="mt-2 bg-red-100 p-2 rounded text-sm">
              npm run docker:up{'\n'}
              npm run db:push{'\n'}
              npm run db:seed
            </pre>
          </div>
        </div>
      </div>
    )
  }

  if (!constitutions) {
    return (
      <div className="min-h-screen p-8 bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading demo...</div>
      </div>
    )
  }

  const activeConstitution = constitutions.find(c => c.status === 'ACTIVE')
  const draftConstitutions = constitutions.filter(c => c.status === 'DRAFT')

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Constitution Designer Demo
              </h1>
              <p className="text-gray-600">
                Interactive demonstration of the complete constitution management system
              </p>
            </div>
            <Link
              href="/"
              className="px-4 py-2 text-blue-600 hover:text-blue-700 border border-blue-600 rounded-lg hover:bg-blue-50"
            >
              ← Back to Home
            </Link>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Demo Data Loaded</h3>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-blue-600">Constitutions:</span>{' '}
                <span className="font-semibold">{constitutions.length}</span>
              </div>
              <div>
                <span className="text-blue-600">Active Version:</span>{' '}
                <span className="font-semibold">{activeConstitution?.version || 'None'}</span>
              </div>
              <div>
                <span className="text-blue-600">Open Proposals:</span>{' '}
                <span className="font-semibold">{proposals?.length || 0}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Sidebar - Constitution List */}
          <div className="lg:col-span-1 space-y-4">
            {/* Active Constitution */}
            {activeConstitution && (
              <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
                <div className="bg-green-600 text-white px-4 py-2 font-semibold">
                  Active Constitution
                </div>
                <button
                  onClick={() => setSelectedConstitution(activeConstitution)}
                  className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${
                    selectedConstitution?.id === activeConstitution.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="font-semibold text-gray-900">
                    {activeConstitution.title}
                  </div>
                  <div className="text-sm text-gray-600">
                    Version {activeConstitution.version} • {activeConstitution.sections.length} sections
                  </div>
                  {activeConstitution.activatedAt && (
                    <div className="text-xs text-gray-500 mt-1">
                      Activated: {new Date(activeConstitution.activatedAt).toLocaleDateString()}
                    </div>
                  )}
                </button>
              </div>
            )}

            {/* Draft Constitutions */}
            {draftConstitutions.length > 0 && (
              <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
                <div className="bg-yellow-600 text-white px-4 py-2 font-semibold">
                  Draft Versions
                </div>
                {draftConstitutions.map((draft) => (
                  <button
                    key={draft.id}
                    onClick={() => setSelectedConstitution(draft)}
                    className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0 ${
                      selectedConstitution?.id === draft.id ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="font-semibold text-gray-900">
                      Version {draft.version}
                    </div>
                    <div className="text-sm text-gray-600">
                      {draft.sections.length} sections • Draft
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Created: {new Date(draft.createdAt).toLocaleDateString()}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Change Proposals */}
            {proposals && proposals.length > 0 && (
              <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
                <div className="bg-purple-600 text-white px-4 py-2 font-semibold">
                  Change Proposals
                </div>
                {proposals.map((proposal) => (
                  <button
                    key={proposal.id}
                    onClick={() => setSelectedProposal(proposal)}
                    className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0 ${
                      selectedProposal?.id === proposal.id ? 'bg-purple-50' : ''
                    }`}
                  >
                    <div className="font-semibold text-gray-900">
                      {proposal.title}
                    </div>
                    <div className="text-sm text-gray-600">
                      By {proposal.proposer.name}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        proposal.status === 'OPEN' ? 'bg-blue-100 text-blue-800' :
                        proposal.status === 'ACCEPTED' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {proposal.status}
                      </span>
                      <span className="text-xs text-gray-500">
                        {proposal.reviews.length} reviews
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-2">
            {selectedProposal ? (
              /* Proposal Detail View */
              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                <div className="mb-6">
                  <button
                    onClick={() => setSelectedProposal(null)}
                    className="text-blue-600 hover:text-blue-700 mb-4"
                  >
                    ← Back to Constitution
                  </button>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {selectedProposal.title}
                  </h2>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>Proposed by {selectedProposal.proposer.name}</span>
                    <span>•</span>
                    <span>{new Date(selectedProposal.createdAt).toLocaleDateString()}</span>
                    <span>•</span>
                    <span className={`px-2 py-0.5 rounded ${
                      selectedProposal.status === 'OPEN' ? 'bg-blue-100 text-blue-800' :
                      selectedProposal.status === 'ACCEPTED' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {selectedProposal.status}
                    </span>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Rationale</h3>
                    <div className="prose prose-sm max-w-none">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {selectedProposal.rationaleMarkdown}
                      </ReactMarkdown>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Proposed Changes</h3>
                    <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                      {selectedProposal.proposedDiffMarkdown}
                    </pre>
                  </div>

                  {selectedProposal.reviews.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">
                        Reviews ({selectedProposal.reviews.length})
                      </h3>
                      <div className="space-y-3">
                        {selectedProposal.reviews.map((review) => (
                          <div key={review.id} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-semibold text-gray-900">
                                {review.reviewer.name}
                              </span>
                              <span className={`text-xs px-2 py-1 rounded font-semibold ${
                                review.decision === 'APPROVE' ? 'bg-green-100 text-green-800' :
                                review.decision === 'REJECT' ? 'bg-red-100 text-red-800' :
                                'bg-yellow-100 text-yellow-800'
                              }`}>
                                {review.decision}
                              </span>
                            </div>
                            <div className="prose prose-sm max-w-none text-gray-700">
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {review.commentMarkdown}
                              </ReactMarkdown>
                            </div>
                            <div className="text-xs text-gray-500 mt-2">
                              {new Date(review.createdAt).toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : selectedConstitution ? (
              /* Constitution Detail View */
              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-8">
                <div className="mb-8 pb-6 border-b border-gray-200">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    {selectedConstitution.title}
                  </h2>
                  <div className="flex gap-4 text-sm text-gray-600">
                    <span>Version {selectedConstitution.version}</span>
                    <span className="capitalize px-2 py-0.5 rounded bg-gray-100">
                      {selectedConstitution.status}
                    </span>
                    {selectedConstitution.activatedAt && (
                      <span>
                        Activated: {new Date(selectedConstitution.activatedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {selectedConstitution.bodyMarkdown && (
                  <div className="mb-8 prose prose-slate max-w-none">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {selectedConstitution.bodyMarkdown}
                    </ReactMarkdown>
                  </div>
                )}

                {selectedConstitution.sections.length > 0 && (
                  <div className="space-y-8">
                    {selectedConstitution.sections.map((section, index) => (
                      <div key={section.id} className="border-l-4 border-blue-500 pl-6">
                        <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                          {index + 1}. {section.heading}
                        </h3>
                        <div className="prose prose-slate max-w-none">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {section.bodyMarkdown}
                          </ReactMarkdown>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-8 text-center text-gray-600">
                Select a constitution or proposal to view
              </div>
            )}
          </div>
        </div>

        {/* Bottom Info */}
        <div className="mt-8 bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">How This Demo Works</h3>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-700">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Data Flow</h4>
              <ol className="list-decimal list-inside space-y-1">
                <li>Data loaded from PostgreSQL via Prisma</li>
                <li>API routes serve typed JSON responses</li>
                <li>SWR fetches and caches data on client</li>
                <li>React components render with type safety</li>
              </ol>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Try the API</h4>
              <div className="space-y-1 font-mono text-xs bg-gray-50 p-3 rounded">
                <div>GET /api/constitutions?communityId={communityId}</div>
                <div>GET /api/constitutions/[id]</div>
                <div>GET /api/proposals?documentId=[id]</div>
                <div>GET /api/proposals/[id]</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
