import { prisma } from '@/lib/prisma'
import { NotFoundError, ValidationError } from '@/lib/errors'
import type {
  ChangeProposalWithRelations,
  CreateChangeProposalRequest,
  CreateChangeReviewRequest,
  ApplyChangeResult
} from '@/types'
import { ProposalStatus, ReviewDecision, DocumentStatus } from '@prisma/client'
import { constitutionService } from './constitution.service'
import * as Diff from 'diff'

export class ChangeProposalService {
  /**
   * Create a new change proposal
   */
  async createProposal(
    data: CreateChangeProposalRequest
  ): Promise<ChangeProposalWithRelations> {
    // Verify document exists and is active
    const document = await prisma.constitutionDocument.findUnique({
      where: { id: data.documentId }
    })

    if (!document) {
      throw new NotFoundError('Constitution document', data.documentId)
    }

    if (document.status !== DocumentStatus.ACTIVE) {
      throw new ValidationError('Can only propose changes to active documents')
    }

    // Verify proposer exists
    const proposer = await prisma.member.findUnique({
      where: { id: data.proposerMemberId }
    })

    if (!proposer) {
      throw new NotFoundError('Member', data.proposerMemberId)
    }

    // Create proposal
    const proposal = await prisma.changeProposal.create({
      data: {
        documentId: data.documentId,
        proposerMemberId: data.proposerMemberId,
        title: data.title,
        proposedDiffMarkdown: data.proposedDiffMarkdown,
        rationaleMarkdown: data.rationaleMarkdown,
        status: ProposalStatus.OPEN
      },
      include: {
        document: true,
        proposer: true,
        reviews: {
          include: {
            reviewer: true
          }
        }
      }
    })

    return proposal
  }

  /**
   * Get proposal by ID
   */
  async getProposalById(id: string): Promise<ChangeProposalWithRelations> {
    const proposal = await prisma.changeProposal.findUnique({
      where: { id },
      include: {
        document: true,
        proposer: true,
        reviews: {
          include: {
            reviewer: true
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!proposal) {
      throw new NotFoundError('Change proposal', id)
    }

    return proposal
  }

  /**
   * Get all proposals for a document
   */
  async getProposalsByDocument(documentId: string) {
    return prisma.changeProposal.findMany({
      where: { documentId },
      include: {
        proposer: true,
        reviews: {
          include: {
            reviewer: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
  }

  /**
   * Create a review for a proposal
   */
  async createReview(data: CreateChangeReviewRequest) {
    // Verify proposal exists and is open
    const proposal = await this.getProposalById(data.changeProposalId)

    if (proposal.status !== ProposalStatus.OPEN) {
      throw new ValidationError('Can only review open proposals')
    }

    // Verify reviewer exists
    const reviewer = await prisma.member.findUnique({
      where: { id: data.reviewerMemberId }
    })

    if (!reviewer) {
      throw new NotFoundError('Member', data.reviewerMemberId)
    }

    // Create review
    return prisma.changeReview.create({
      data: {
        changeProposalId: data.changeProposalId,
        reviewerMemberId: data.reviewerMemberId,
        decision: data.decision,
        commentMarkdown: data.commentMarkdown
      },
      include: {
        reviewer: true
      }
    })
  }

  /**
   * Accept a proposal and create new version
   */
  async acceptProposal(proposalId: string): Promise<ApplyChangeResult> {
    const proposal = await this.getProposalById(proposalId)

    if (proposal.status !== ProposalStatus.OPEN) {
      throw new ValidationError('Proposal is not open')
    }

    // Get current document with sections
    const currentDocument = await constitutionService.getConstitutionById(
      proposal.documentId
    )

    // Apply the changes (this is a simplified version - in production you'd parse the diff)
    const newBodyMarkdown = this.applyDiff(
      currentDocument.bodyMarkdown,
      proposal.proposedDiffMarkdown
    )

    // Create new draft version
    const newDocument = await constitutionService.createConstitution({
      communityId: currentDocument.communityId,
      title: currentDocument.title,
      bodyMarkdown: newBodyMarkdown,
      sections: currentDocument.sections.map((section) => ({
        heading: section.heading,
        bodyMarkdown: section.bodyMarkdown,
        orderIndex: section.orderIndex
      }))
    })

    // Update proposal status
    const updatedProposal = await prisma.changeProposal.update({
      where: { id: proposalId },
      data: {
        status: ProposalStatus.ACCEPTED,
        resolvedAt: new Date()
      }
    })

    return {
      newDocument,
      appliedProposal: updatedProposal
    }
  }

  /**
   * Reject a proposal
   */
  async rejectProposal(proposalId: string) {
    const proposal = await this.getProposalById(proposalId)

    if (proposal.status !== ProposalStatus.OPEN) {
      throw new ValidationError('Proposal is not open')
    }

    return prisma.changeProposal.update({
      where: { id: proposalId },
      data: {
        status: ProposalStatus.REJECTED,
        resolvedAt: new Date()
      }
    })
  }

  /**
   * Generate diff between two markdown texts
   */
  generateDiff(oldText: string, newText: string): string {
    const diff = Diff.createPatch('constitution', oldText, newText)
    return diff
  }

  /**
   * Apply diff to text (simplified version)
   */
  private applyDiff(originalText: string, diffMarkdown: string): string {
    // In a production system, you'd properly parse and apply the diff
    // For this demo, we'll use a simple approach
    try {
      const patches = Diff.parsePatch(diffMarkdown)
      if (patches.length > 0) {
        const result = Diff.applyPatch(originalText, patches[0])
        return typeof result === 'string' ? result : originalText
      }
    } catch (error) {
      console.error('Error applying diff:', error)
    }
    return originalText
  }
}

export const changeProposalService = new ChangeProposalService()
