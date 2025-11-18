import { NextRequest, NextResponse } from 'next/server'
import { constitutionService } from '@/services/constitution.service'
import { AppError } from '@/lib/errors'
import type { UpdateConstitutionRequest } from '@/types'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const constitution = await constitutionService.getConstitutionById(params.id)
    return NextResponse.json(constitution)
  } catch (error) {
    return handleError(error)
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: UpdateConstitutionRequest = await request.json()
    const constitution = await constitutionService.updateConstitution(
      params.id,
      body
    )
    return NextResponse.json(constitution)
  } catch (error) {
    return handleError(error)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await constitutionService.deleteConstitution(params.id)
    return NextResponse.json({ success: true })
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
