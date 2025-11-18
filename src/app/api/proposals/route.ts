import { NextRequest, NextResponse } from 'next/server'
import { changeProposalService } from '@/services/change-proposal.service'
import { AppError } from '@/lib/errors'
import type { CreateChangeProposalRequest } from '@/types'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const documentId = searchParams.get('documentId')

    if (!documentId) {
      return NextResponse.json(
        { error: 'documentId is required' },
        { status: 400 }
      )
    }

    const proposals = await changeProposalService.getProposalsByDocument(
      documentId
    )

    return NextResponse.json(proposals)
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateChangeProposalRequest = await request.json()

    // Basic validation
    if (
      !body.documentId ||
      !body.proposerMemberId ||
      !body.title ||
      !body.proposedDiffMarkdown ||
      !body.rationaleMarkdown
    ) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const proposal = await changeProposalService.createProposal(body)

    return NextResponse.json(proposal, { status: 201 })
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
