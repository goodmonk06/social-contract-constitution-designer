/**
 * Storage adapter interface for file storage (exports, attachments, etc.)
 */
export interface IStorageAdapter {
  /**
   * Upload a file
   */
  upload(key: string, data: Buffer | string, metadata?: StorageMetadata): Promise<string>

  /**
   * Download a file
   */
  download(key: string): Promise<Buffer>

  /**
   * Delete a file
   */
  delete(key: string): Promise<void>

  /**
   * Check if a file exists
   */
  exists(key: string): Promise<boolean>

  /**
   * Get a signed URL for temporary access
   */
  getSignedUrl(key: string, expiresIn: number): Promise<string>

  /**
   * List files with a prefix
   */
  list(prefix: string): Promise<string[]>
}

export interface StorageMetadata {
  contentType?: string
  size?: number
  tags?: Record<string, string>
  [key: string]: any
}

/**
 * Local filesystem storage adapter
 */
export class LocalStorageAdapter implements IStorageAdapter {
  constructor(private basePath: string = './storage') {}

  async upload(key: string, data: Buffer | string): Promise<string> {
    const fs = await import('fs/promises')
    const path = await import('path')

    const fullPath = path.join(this.basePath, key)
    const dir = path.dirname(fullPath)

    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(fullPath, data)

    return fullPath
  }

  async download(key: string): Promise<Buffer> {
    const fs = await import('fs/promises')
    const path = await import('path')

    const fullPath = path.join(this.basePath, key)
    return fs.readFile(fullPath)
  }

  async delete(key: string): Promise<void> {
    const fs = await import('fs/promises')
    const path = await import('path')

    const fullPath = path.join(this.basePath, key)
    await fs.unlink(fullPath)
  }

  async exists(key: string): Promise<boolean> {
    const fs = await import('fs/promises')
    const path = await import('path')

    const fullPath = path.join(this.basePath, key)
    try {
      await fs.access(fullPath)
      return true
    } catch {
      return false
    }
  }

  async getSignedUrl(key: string, expiresIn: number): Promise<string> {
    // Local files don't need signed URLs
    return `/storage/${key}`
  }

  async list(prefix: string): Promise<string[]> {
    const fs = await import('fs/promises')
    const path = await import('path')

    const fullPath = path.join(this.basePath, prefix)
    try {
      const files = await fs.readdir(fullPath, { recursive: true })
      return files as string[]
    } catch {
      return []
    }
  }
}

/**
 * S3-compatible storage adapter (stub for future implementation)
 */
export class S3StorageAdapter implements IStorageAdapter {
  constructor(
    private config: {
      bucket: string
      region: string
      accessKeyId: string
      secretAccessKey: string
    }
  ) {}

  async upload(key: string, data: Buffer | string): Promise<string> {
    // TODO: Implement S3 upload
    console.log('S3 upload would happen:', key)
    return `s3://${this.config.bucket}/${key}`
  }

  async download(key: string): Promise<Buffer> {
    // TODO: Implement S3 download
    return Buffer.from('')
  }

  async delete(key: string): Promise<void> {
    // TODO: Implement S3 delete
  }

  async exists(key: string): Promise<boolean> {
    // TODO: Implement S3 exists check
    return false
  }

  async getSignedUrl(key: string, expiresIn: number): Promise<string> {
    // TODO: Implement S3 signed URL generation
    return ''
  }

  async list(prefix: string): Promise<string[]> {
    // TODO: Implement S3 list
    return []
  }
}
