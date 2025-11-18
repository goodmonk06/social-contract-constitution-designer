import { ChangeProposalService } from '../change-proposal.service'
import { NotFoundError, ValidationError } from '@/lib/errors'
import { ProposalStatus, DocumentStatus } from '@prisma/client'

// Mock Prisma
jest.mock('@/lib/prisma', () => ({
  prisma: {
    constitutionDocument: {
      findUnique: jest.fn(),
    },
    member: {
      findUnique: jest.fn(),
    },
    changeProposal: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    changeReview: {
      create: jest.fn(),
    },
  },
}))

describe('ChangeProposalService', () => {
  let service: ChangeProposalService

  beforeEach(() => {
    service = new ChangeProposalService()
    jest.clearAllMocks()
  })

  describe('createProposal', () => {
    it('should create a new change proposal', async () => {
      const mockDocument = {
        id: 'doc-1',
        status: DocumentStatus.ACTIVE,
      }
      const mockMember = {
        id: 'member-1',
        name: 'Test Member',
      }
      const mockProposal = {
        id: 'proposal-1',
        documentId: 'doc-1',
        proposerMemberId: 'member-1',
        title: 'Test Proposal',
        status: ProposalStatus.OPEN,
        document: mockDocument,
        proposer: mockMember,
        reviews: [],
      }

      const { prisma } = require('@/lib/prisma')
      prisma.constitutionDocument.findUnique.mockResolvedValue(mockDocument)
      prisma.member.findUnique.mockResolvedValue(mockMember)
      prisma.changeProposal.create.mockResolvedValue(mockProposal)

      const result = await service.createProposal({
        documentId: 'doc-1',
        proposerMemberId: 'member-1',
        title: 'Test Proposal',
        proposedDiffMarkdown: 'diff',
        rationaleMarkdown: 'rationale',
      })

      expect(result).toEqual(mockProposal)
      expect(prisma.changeProposal.create).toHaveBeenCalled()
    })

    it('should throw ValidationError if document is not active', async () => {
      const mockDocument = {
        id: 'doc-1',
        status: DocumentStatus.DRAFT,
      }

      const { prisma } = require('@/lib/prisma')
      prisma.constitutionDocument.findUnique.mockResolvedValue(mockDocument)

      await expect(
        service.createProposal({
          documentId: 'doc-1',
          proposerMemberId: 'member-1',
          title: 'Test',
          proposedDiffMarkdown: 'diff',
          rationaleMarkdown: 'rationale',
        })
      ).rejects.toThrow(ValidationError)
    })
  })

  describe('generateDiff', () => {
    it('should generate a diff between two texts', () => {
      const oldText = 'Hello world'
      const newText = 'Hello there world'

      const diff = service.generateDiff(oldText, newText)

      expect(diff).toContain('Hello')
      expect(diff).toContain('world')
    })
  })
})
