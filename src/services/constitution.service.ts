import { prisma } from '@/lib/prisma'
import { NotFoundError, ValidationError, ConflictError } from '@/lib/errors'
import type {
  ConstitutionDocumentWithSections,
  CreateConstitutionRequest,
  UpdateConstitutionRequest,
  VersioningResult
} from '@/types'
import { DocumentStatus } from '@prisma/client'

export class ConstitutionService {
  /**
   * Create a new constitution document
   */
  async createConstitution(
    data: CreateConstitutionRequest
  ): Promise<ConstitutionDocumentWithSections> {
    // Verify community exists
    const community = await prisma.community.findUnique({
      where: { id: data.communityId }
    })

    if (!community) {
      throw new NotFoundError('Community', data.communityId)
    }

    // Get next version number
    const latestVersion = await prisma.constitutionDocument.findFirst({
      where: { communityId: data.communityId },
      orderBy: { version: 'desc' }
    })

    const nextVersion = (latestVersion?.version || 0) + 1

    // Create document with sections
    const document = await prisma.constitutionDocument.create({
      data: {
        communityId: data.communityId,
        title: data.title,
        version: nextVersion,
        bodyMarkdown: data.bodyMarkdown,
        status: DocumentStatus.DRAFT,
        sections: {
          create: data.sections.map((section) => ({
            heading: section.heading,
            bodyMarkdown: section.bodyMarkdown,
            orderIndex: section.orderIndex
          }))
        }
      },
      include: {
        sections: {
          orderBy: { orderIndex: 'asc' }
        }
      }
    })

    return document
  }

  /**
   * Get constitution document by ID
   */
  async getConstitutionById(id: string): Promise<ConstitutionDocumentWithSections> {
    const document = await prisma.constitutionDocument.findUnique({
      where: { id },
      include: {
        sections: {
          orderBy: { orderIndex: 'asc' }
        }
      }
    })

    if (!document) {
      throw new NotFoundError('Constitution document', id)
    }

    return document
  }

  /**
   * Get all constitutions for a community
   */
  async getConstitutionsByCommunity(communityId: string) {
    return prisma.constitutionDocument.findMany({
      where: { communityId },
      include: {
        sections: {
          orderBy: { orderIndex: 'asc' }
        }
      },
      orderBy: [
        { status: 'asc' },
        { version: 'desc' }
      ]
    })
  }

  /**
   * Get active constitution for a community
   */
  async getActiveConstitution(
    communityId: string
  ): Promise<ConstitutionDocumentWithSections | null> {
    return prisma.constitutionDocument.findFirst({
      where: {
        communityId,
        status: DocumentStatus.ACTIVE
      },
      include: {
        sections: {
          orderBy: { orderIndex: 'asc' }
        }
      }
    })
  }

  /**
   * Update a constitution document
   */
  async updateConstitution(
    id: string,
    data: UpdateConstitutionRequest
  ): Promise<ConstitutionDocumentWithSections> {
    const existing = await this.getConstitutionById(id)

    if (existing.status !== DocumentStatus.DRAFT) {
      throw new ValidationError('Only draft documents can be updated')
    }

    // Update document
    const updates: any = {}
    if (data.title) updates.title = data.title
    if (data.bodyMarkdown) updates.bodyMarkdown = data.bodyMarkdown

    // Handle sections update
    if (data.sections) {
      // Delete existing sections and recreate
      await prisma.constitutionSection.deleteMany({
        where: { documentId: id }
      })

      updates.sections = {
        create: data.sections.map((section) => ({
          heading: section.heading,
          bodyMarkdown: section.bodyMarkdown,
          orderIndex: section.orderIndex
        }))
      }
    }

    const document = await prisma.constitutionDocument.update({
      where: { id },
      data: updates,
      include: {
        sections: {
          orderBy: { orderIndex: 'asc' }
        }
      }
    })

    return document
  }

  /**
   * Activate a constitution document
   */
  async activateConstitution(id: string): Promise<VersioningResult> {
    const document = await this.getConstitutionById(id)

    if (document.status !== DocumentStatus.DRAFT) {
      throw new ValidationError('Only draft documents can be activated')
    }

    // Check for existing active document
    const activeDocument = await prisma.constitutionDocument.findFirst({
      where: {
        communityId: document.communityId,
        status: DocumentStatus.ACTIVE
      }
    })

    // Use transaction to ensure atomicity
    const [newDocument, previousDocument] = await prisma.$transaction(async (tx) => {
      // Deprecate current active document if exists
      let deprecated = null
      if (activeDocument) {
        deprecated = await tx.constitutionDocument.update({
          where: { id: activeDocument.id },
          data: {
            status: DocumentStatus.DEPRECATED,
            deprecatedAt: new Date()
          }
        })
      }

      // Activate new document
      const activated = await tx.constitutionDocument.update({
        where: { id },
        data: {
          status: DocumentStatus.ACTIVE,
          activatedAt: new Date()
        }
      })

      return [activated, deprecated]
    })

    return {
      newDocument,
      previousDocument: previousDocument!
    }
  }

  /**
   * Deprecate a constitution document
   */
  async deprecateConstitution(id: string) {
    const document = await this.getConstitutionById(id)

    if (document.status === DocumentStatus.DEPRECATED) {
      throw new ValidationError('Document is already deprecated')
    }

    return prisma.constitutionDocument.update({
      where: { id },
      data: {
        status: DocumentStatus.DEPRECATED,
        deprecatedAt: new Date()
      },
      include: {
        sections: {
          orderBy: { orderIndex: 'asc' }
        }
      }
    })
  }

  /**
   * Delete a constitution document (only drafts)
   */
  async deleteConstitution(id: string): Promise<void> {
    const document = await this.getConstitutionById(id)

    if (document.status !== DocumentStatus.DRAFT) {
      throw new ValidationError('Only draft documents can be deleted')
    }

    await prisma.constitutionDocument.delete({
      where: { id }
    })
  }
}

export const constitutionService = new ConstitutionService()
