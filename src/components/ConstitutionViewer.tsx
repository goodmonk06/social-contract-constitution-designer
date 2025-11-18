'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ConstitutionDocumentWithSections } from '@/types'

interface ConstitutionViewerProps {
  constitution: ConstitutionDocumentWithSections
}

export default function ConstitutionViewer({
  constitution
}: ConstitutionViewerProps) {
  return (
    <div className="bg-white p-8 rounded-lg shadow-md">
      {/* Header */}
      <div className="mb-8 pb-6 border-b border-gray-200">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {constitution.title}
        </h1>
        <div className="flex gap-4 text-sm text-gray-600">
          <span>Version {constitution.version}</span>
          <span className="capitalize">{constitution.status}</span>
          {constitution.activatedAt && (
            <span>
              Activated: {new Date(constitution.activatedAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      {constitution.bodyMarkdown && (
        <div className="mb-8 markdown-preview">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {constitution.bodyMarkdown}
          </ReactMarkdown>
        </div>
      )}

      {/* Sections */}
      {constitution.sections.length > 0 && (
        <div className="space-y-8">
          {constitution.sections.map((section, index) => (
            <div key={section.id} className="border-l-4 border-blue-500 pl-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {index + 1}. {section.heading}
              </h2>
              <div className="markdown-preview">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {section.bodyMarkdown}
                </ReactMarkdown>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
