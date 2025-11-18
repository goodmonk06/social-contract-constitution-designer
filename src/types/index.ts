import {
  ConstitutionDocument,
  ConstitutionSection,
  ChangeProposal,
  ChangeReview,
  Member,
  Community,
  DocumentStatus,
  ProposalStatus,
  ReviewDecision
} from '@prisma/client'

// Re-export Prisma types
export type {
  ConstitutionDocument,
  ConstitutionSection,
  ChangeProposal,
  ChangeReview,
  Member,
  Community,
  DocumentStatus,
  ProposalStatus,
  ReviewDecision
}

// Extended types with relations
export type ConstitutionDocumentWithSections = ConstitutionDocument & {
  sections: ConstitutionSection[]
}

export type ConstitutionDocumentWithRelations = ConstitutionDocument & {
  sections: ConstitutionSection[]
  community: Community
  changeProposals: ChangeProposal[]
}

export type ChangeProposalWithRelations = ChangeProposal & {
  document: ConstitutionDocument
  proposer: Member
  reviews: (ChangeReview & { reviewer: Member })[]
}

export type ChangeReviewWithReviewer = ChangeReview & {
  reviewer: Member
}

// DTOs for API requests
export interface CreateConstitutionRequest {
  communityId: string
  title: string
  bodyMarkdown: string
  sections: {
    heading: string
    bodyMarkdown: string
    orderIndex: number
  }[]
}

export interface UpdateConstitutionRequest {
  title?: string
  bodyMarkdown?: string
  sections?: {
    id?: string
    heading: string
    bodyMarkdown: string
    orderIndex: number
  }[]
}

export interface CreateChangeProposalRequest {
  documentId: string
  proposerMemberId: string
  title: string
  proposedDiffMarkdown: string
  rationaleMarkdown: string
}

export interface CreateChangeReviewRequest {
  changeProposalId: string
  reviewerMemberId: string
  decision: ReviewDecision
  commentMarkdown: string
}

export interface AIAssistanceRequest {
  prompt: string
  context?: string
  type: 'draft' | 'suggest' | 'improve'
}

export interface AIAssistanceResponse {
  generatedText: string
  usage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

// Versioning types
export interface VersioningResult {
  newDocument: ConstitutionDocument
  previousDocument: ConstitutionDocument
}

export interface ApplyChangeResult {
  newDocument: ConstitutionDocumentWithSections
  appliedProposal: ChangeProposal
}
