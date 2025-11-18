import { z } from 'zod'
import { DocumentStatus, ProposalStatus, ReviewDecision } from '@prisma/client'

// Constitution validation schemas
export const createConstitutionSchema = z.object({
  communityId: z.string().min(1, 'Community ID is required'),
  title: z.string().min(3, 'Title must be at least 3 characters').max(200, 'Title too long'),
  bodyMarkdown: z.string().min(1, 'Body content is required'),
  sections: z.array(
    z.object({
      heading: z.string().min(1, 'Section heading is required').max(200),
      bodyMarkdown: z.string().min(1, 'Section content is required'),
      orderIndex: z.number().int().min(0)
    })
  ).default([])
})

export const updateConstitutionSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  bodyMarkdown: z.string().min(1).optional(),
  sections: z.array(
    z.object({
      id: z.string().optional(),
      heading: z.string().min(1).max(200),
      bodyMarkdown: z.string().min(1),
      orderIndex: z.number().int().min(0)
    })
  ).optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: 'At least one field must be provided for update'
})

// Change proposal validation schemas
export const createChangeProposalSchema = z.object({
  documentId: z.string().min(1, 'Document ID is required'),
  proposerMemberId: z.string().min(1, 'Proposer member ID is required'),
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  proposedDiffMarkdown: z.string().min(1, 'Diff content is required'),
  rationaleMarkdown: z.string().min(10, 'Rationale must be at least 10 characters')
})

export const createChangeReviewSchema = z.object({
  reviewerMemberId: z.string().min(1, 'Reviewer member ID is required'),
  decision: z.nativeEnum(ReviewDecision, {
    errorMap: () => ({ message: 'Decision must be APPROVE, REQUEST_CHANGES, or REJECT' })
  }),
  commentMarkdown: z.string().min(5, 'Comment must be at least 5 characters')
})

// AI assistance validation schemas
export const aiAssistanceSchema = z.object({
  type: z.enum(['draft', 'suggest', 'improve'], {
    errorMap: () => ({ message: 'Type must be draft, suggest, or improve' })
  }),
  prompt: z.string().min(5, 'Prompt must be at least 5 characters').max(2000),
  context: z.string().max(10000).optional()
})

// Community validation schemas
export const createCommunitySchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters').max(100),
  description: z.string().max(500).optional()
})

export const updateCommunitySchema = z.object({
  name: z.string().min(3).max(100).optional(),
  description: z.string().max(500).optional().nullable()
}).refine((data) => Object.keys(data).length > 0, {
  message: 'At least one field must be provided for update'
})

// Member validation schemas
export const createMemberSchema = z.object({
  communityId: z.string().min(1, 'Community ID is required'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  role: z.string().default('member')
})

export const updateMemberSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  role: z.string().optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: 'At least one field must be provided for update'
})

// Query parameter validation schemas
export const communityIdQuerySchema = z.object({
  communityId: z.string().min(1, 'Community ID is required')
})

export const documentIdQuerySchema = z.object({
  documentId: z.string().min(1, 'Document ID is required')
})

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
})

// Types derived from schemas
export type CreateConstitutionInput = z.infer<typeof createConstitutionSchema>
export type UpdateConstitutionInput = z.infer<typeof updateConstitutionSchema>
export type CreateChangeProposalInput = z.infer<typeof createChangeProposalSchema>
export type CreateChangeReviewInput = z.infer<typeof createChangeReviewSchema>
export type AIAssistanceInput = z.infer<typeof aiAssistanceSchema>
export type CreateCommunityInput = z.infer<typeof createCommunitySchema>
export type UpdateCommunityInput = z.infer<typeof updateCommunitySchema>
export type CreateMemberInput = z.infer<typeof createMemberSchema>
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>

/**
 * Validates request body and returns parsed data or throws validation error
 */
export function validateRequestBody<T>(
  schema: z.ZodSchema<T>,
  body: unknown
): T {
  return schema.parse(body)
}

/**
 * Validates query parameters and returns parsed data or throws validation error
 */
export function validateQueryParams<T>(
  schema: z.ZodSchema<T>,
  params: unknown
): T {
  return schema.parse(params)
}
