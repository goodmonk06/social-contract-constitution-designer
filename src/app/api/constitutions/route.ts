import { NextRequest, NextResponse } from 'next/server'
import { constitutionService } from '@/services/constitution.service'
import { AppError } from '@/lib/errors'
import type { CreateConstitutionRequest } from '@/types'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const communityId = searchParams.get('communityId')

    if (!communityId) {
      return NextResponse.json(
        { error: 'communityId is required' },
        { status: 400 }
      )
    }

    const constitutions = await constitutionService.getConstitutionsByCommunity(
      communityId
    )

    return NextResponse.json(constitutions)
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateConstitutionRequest = await request.json()

    // Basic validation
    if (!body.communityId || !body.title || !body.bodyMarkdown) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const constitution = await constitutionService.createConstitution(body)

    return NextResponse.json(constitution, { status: 201 })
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
