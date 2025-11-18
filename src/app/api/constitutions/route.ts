import { NextRequest, NextResponse } from 'next/server'
import { constitutionService } from '@/services/constitution.service'
import { AppError } from '@/lib/errors'
import { createConstitutionSchema, communityIdQuerySchema, validateRequestBody, validateQueryParams } from '@/lib/validation'
import { z } from 'zod'

export async function GET(request: NextRequest) {
  try {
    const searchParams = Object.fromEntries(request.nextUrl.searchParams)
    const { communityId } = validateQueryParams(communityIdQuerySchema, searchParams)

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
    const body = await request.json()
    const validatedData = validateRequestBody(createConstitutionSchema, body)

    const constitution = await constitutionService.createConstitution(validatedData)

    return NextResponse.json(constitution, { status: 201 })
  } catch (error) {
    return handleError(error)
  }
}

function handleError(error: unknown) {
  console.error('API Error:', error)

  if (error instanceof z.ZodError) {
    return NextResponse.json(
      {
        error: 'Validation error',
        code: 'VALIDATION_ERROR',
        details: error.errors
      },
      { status: 400 }
    )
  }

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
