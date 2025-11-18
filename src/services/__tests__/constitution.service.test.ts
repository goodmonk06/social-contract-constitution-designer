import { ConstitutionService } from '../constitution.service'
import { NotFoundError, ValidationError } from '@/lib/errors'
import { DocumentStatus } from '@prisma/client'

// Mock Prisma
jest.mock('@/lib/prisma', () => ({
  prisma: {
    community: {
      findUnique: jest.fn(),
    },
    constitutionDocument: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    constitutionSection: {
      deleteMany: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}))

describe('ConstitutionService', () => {
  let service: ConstitutionService

  beforeEach(() => {
    service = new ConstitutionService()
    jest.clearAllMocks()
  })

  describe('createConstitution', () => {
    it('should create a new constitution with sections', async () => {
      const mockCommunity = { id: 'community-1', name: 'Test Community' }
      const mockDocument = {
        id: 'doc-1',
        communityId: 'community-1',
        title: 'Test Constitution',
        version: 1,
        status: DocumentStatus.DRAFT,
        bodyMarkdown: 'Test body',
        sections: [],
      }

      const { prisma } = require('@/lib/prisma')
      prisma.community.findUnique.mockResolvedValue(mockCommunity)
      prisma.constitutionDocument.findFirst.mockResolvedValue(null)
      prisma.constitutionDocument.create.mockResolvedValue(mockDocument)

      const result = await service.createConstitution({
        communityId: 'community-1',
        title: 'Test Constitution',
        bodyMarkdown: 'Test body',
        sections: [],
      })

      expect(result).toEqual(mockDocument)
      expect(prisma.constitutionDocument.create).toHaveBeenCalled()
    })

    it('should throw NotFoundError if community does not exist', async () => {
      const { prisma } = require('@/lib/prisma')
      prisma.community.findUnique.mockResolvedValue(null)

      await expect(
        service.createConstitution({
          communityId: 'invalid',
          title: 'Test',
          bodyMarkdown: 'Test',
          sections: [],
        })
      ).rejects.toThrow(NotFoundError)
    })
  })

  describe('activateConstitution', () => {
    it('should throw ValidationError if document is not draft', async () => {
      const mockDocument = {
        id: 'doc-1',
        status: DocumentStatus.ACTIVE,
        sections: [],
      }

      const { prisma } = require('@/lib/prisma')
      prisma.constitutionDocument.findUnique.mockResolvedValue(mockDocument)

      await expect(service.activateConstitution('doc-1')).rejects.toThrow(
        ValidationError
      )
    })
  })
})
