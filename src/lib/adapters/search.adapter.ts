/**
 * Search adapter interface for full-text search capabilities
 */
export interface ISearchAdapter {
  /**
   * Index a document
   */
  index(document: SearchDocument): Promise<void>

  /**
   * Index multiple documents
   */
  indexBulk(documents: SearchDocument[]): Promise<void>

  /**
   * Search documents
   */
  search(query: string, options?: SearchOptions): Promise<SearchResult[]>

  /**
   * Delete a document from the index
   */
  delete(id: string): Promise<void>

  /**
   * Clear all documents
   */
  clear(): Promise<void>
}

export interface SearchDocument {
  id: string
  type: 'constitution' | 'section' | 'proposal' | 'comment'
  title: string
  content: string
  metadata?: Record<string, any>
  tags?: string[]
}

export interface SearchOptions {
  limit?: number
  offset?: number
  filters?: Record<string, any>
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface SearchResult {
  id: string
  type: string
  title: string
  excerpt: string
  score: number
  highlights?: string[]
}

/**
 * In-memory search adapter (simple implementation)
 */
export class InMemorySearchAdapter implements ISearchAdapter {
  private documents: Map<string, SearchDocument> = new Map()

  async index(document: SearchDocument): Promise<void> {
    this.documents.set(document.id, document)
  }

  async indexBulk(documents: SearchDocument[]): Promise<void> {
    for (const doc of documents) {
      await this.index(doc)
    }
  }

  async search(query: string, options: SearchOptions = {}): Promise<SearchResult[]> {
    const {
      limit = 20,
      offset = 0,
      filters = {},
      sortBy = 'score',
      sortOrder = 'desc'
    } = options

    const lowerQuery = query.toLowerCase()
    const results: SearchResult[] = []

    for (const [id, doc] of this.documents) {
      // Simple text matching
      const titleMatch = doc.title.toLowerCase().includes(lowerQuery)
      const contentMatch = doc.content.toLowerCase().includes(lowerQuery)

      if (titleMatch || contentMatch) {
        // Calculate simple score
        let score = 0
        if (titleMatch) score += 10
        if (contentMatch) score += 5

        // Apply filters
        let matchesFilters = true
        for (const [key, value] of Object.entries(filters)) {
          if (doc.metadata?.[key] !== value) {
            matchesFilters = false
            break
          }
        }

        if (matchesFilters) {
          results.push({
            id,
            type: doc.type,
            title: doc.title,
            excerpt: this.getExcerpt(doc.content, lowerQuery),
            score,
            highlights: this.getHighlights(doc.content, lowerQuery)
          })
        }
      }
    }

    // Sort results
    results.sort((a, b) => {
      if (sortOrder === 'desc') {
        return b.score - a.score
      }
      return a.score - b.score
    })

    // Paginate
    return results.slice(offset, offset + limit)
  }

  async delete(id: string): Promise<void> {
    this.documents.delete(id)
  }

  async clear(): Promise<void> {
    this.documents.clear()
  }

  private getExcerpt(content: string, query: string, length: number = 200): string {
    const index = content.toLowerCase().indexOf(query)
    if (index === -1) {
      return content.substring(0, length) + '...'
    }

    const start = Math.max(0, index - 50)
    const end = Math.min(content.length, index + query.length + 150)
    const excerpt = content.substring(start, end)

    return (start > 0 ? '...' : '') + excerpt + (end < content.length ? '...' : '')
  }

  private getHighlights(content: string, query: string, maxHighlights: number = 3): string[] {
    const highlights: string[] = []
    const lowerContent = content.toLowerCase()
    let lastIndex = 0

    for (let i = 0; i < maxHighlights; i++) {
      const index = lowerContent.indexOf(query, lastIndex)
      if (index === -1) break

      const start = Math.max(0, index - 30)
      const end = Math.min(content.length, index + query.length + 30)
      highlights.push(content.substring(start, end))

      lastIndex = index + query.length
    }

    return highlights
  }
}
