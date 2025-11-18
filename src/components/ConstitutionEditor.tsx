'use client'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ConstitutionSection } from '@/types'

interface ConstitutionEditorProps {
  initialTitle?: string
  initialBody?: string
  initialSections?: ConstitutionSection[]
  onSave: (data: {
    title: string
    bodyMarkdown: string
    sections: Array<{
      heading: string
      bodyMarkdown: string
      orderIndex: number
    }>
  }) => Promise<void>
}

export default function ConstitutionEditor({
  initialTitle = '',
  initialBody = '',
  initialSections = [],
  onSave
}: ConstitutionEditorProps) {
  const [title, setTitle] = useState(initialTitle)
  const [bodyMarkdown, setBodyMarkdown] = useState(initialBody)
  const [sections, setSections] = useState<
    Array<{
      id?: string
      heading: string
      bodyMarkdown: string
      orderIndex: number
    }>
  >(
    initialSections.length > 0
      ? initialSections.map((s) => ({
          id: s.id,
          heading: s.heading,
          bodyMarkdown: s.bodyMarkdown,
          orderIndex: s.orderIndex
        }))
      : []
  )
  const [preview, setPreview] = useState(false)
  const [saving, setSaving] = useState(false)

  const addSection = () => {
    setSections([
      ...sections,
      {
        heading: 'New Section',
        bodyMarkdown: '',
        orderIndex: sections.length
      }
    ])
  }

  const updateSection = (
    index: number,
    field: 'heading' | 'bodyMarkdown',
    value: string
  ) => {
    const updated = [...sections]
    updated[index] = { ...updated[index], [field]: value }
    setSections(updated)
  }

  const removeSection = (index: number) => {
    const updated = sections.filter((_, i) => i !== index)
    // Reindex
    updated.forEach((s, i) => (s.orderIndex = i))
    setSections(updated)
  }

  const moveSection = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === sections.length - 1)
    ) {
      return
    }

    const newIndex = direction === 'up' ? index - 1 : index + 1
    const updated = [...sections]
    const temp = updated[index]
    updated[index] = updated[newIndex]
    updated[newIndex] = temp

    // Reindex
    updated.forEach((s, i) => (s.orderIndex = i))
    setSections(updated)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await onSave({ title, bodyMarkdown, sections })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Constitution Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="e.g., Community Constitution v1.0"
        />
      </div>

      {/* Body */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Preamble / Overview
        </label>
        <div className="flex gap-2 mb-2">
          <button
            onClick={() => setPreview(false)}
            className={`px-4 py-2 rounded ${
              !preview ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            Edit
          </button>
          <button
            onClick={() => setPreview(true)}
            className={`px-4 py-2 rounded ${
              preview ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            Preview
          </button>
        </div>
        {preview ? (
          <div className="border border-gray-300 rounded-lg p-4 min-h-[200px] bg-white markdown-preview">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {bodyMarkdown || '*No content yet*'}
            </ReactMarkdown>
          </div>
        ) : (
          <textarea
            value={bodyMarkdown}
            onChange={(e) => setBodyMarkdown(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
            rows={10}
            placeholder="# Preamble&#10;&#10;We, the members of this community..."
          />
        )}
      </div>

      {/* Sections */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Sections
          </label>
          <button
            onClick={addSection}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            + Add Section
          </button>
        </div>

        <div className="space-y-4">
          {sections.map((section, index) => (
            <div key={index} className="border border-gray-300 rounded-lg p-4 bg-white">
              <div className="flex justify-between items-start mb-2">
                <input
                  type="text"
                  value={section.heading}
                  onChange={(e) => updateSection(index, 'heading', e.target.value)}
                  className="flex-1 px-3 py-1 border border-gray-300 rounded font-semibold"
                  placeholder="Section heading"
                />
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => moveSection(index, 'up')}
                    disabled={index === 0}
                    className="px-2 py-1 bg-gray-200 text-gray-700 rounded disabled:opacity-50"
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => moveSection(index, 'down')}
                    disabled={index === sections.length - 1}
                    className="px-2 py-1 bg-gray-200 text-gray-700 rounded disabled:opacity-50"
                  >
                    ↓
                  </button>
                  <button
                    onClick={() => removeSection(index)}
                    className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <textarea
                value={section.bodyMarkdown}
                onChange={(e) => updateSection(index, 'bodyMarkdown', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded font-mono text-sm"
                rows={6}
                placeholder="Section content in markdown..."
              />
            </div>
          ))}
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving || !title}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving...' : 'Save Constitution'}
        </button>
      </div>
    </div>
  )
}
