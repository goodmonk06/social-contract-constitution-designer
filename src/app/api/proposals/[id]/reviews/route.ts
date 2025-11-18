import { NextRequest, NextResponse } from 'next/server'
import { changeProposalService } from '@/services/change-proposal.service'
import { AppError } from '@/lib/errors'
import type { CreateChangeReviewRequest } from '@/types'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: Omit<CreateChangeReviewRequest, 'changeProposalId'> = await request.json()

    // Basic validation
    if (!body.reviewerMemberId || !body.decision || !body.commentMarkdown) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const review = await changeProposalService.createReview({
      changeProposalId: params.id,
      ...body
    })

    return NextResponse.json(review, { status: 201 })
  } catch (error) {
    return handleError(error)
  }
}

function handleError(error: unknown) {
  console.error('API Error:', error)

  if (error instanceof AppError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.statusCode }
    )
  }

  return NextResponse.json(
    { error: 'Internal server error' },
    { status: 500 }
  )
}
