import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleAPIError } from '@/lib/api-handler'
import { updateMemberSchema, validateRequestBody } from '@/lib/validation'
import { NotFoundError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()

  try {
    const member = await prisma.member.findUnique({
      where: { id: params.id },
      include: {
        community: true,
        proposedChanges: {
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        reviews: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    })

    if (!member) {
      throw new NotFoundError('Member', params.id)
    }

    metrics.apiRequest('GET', '/api/members/[id]', 200, Date.now() - startTime)
    logger.info('Member retrieved', { memberId: params.id })

    return NextResponse.json(member)
  } catch (error) {
    metrics.apiRequest('GET', '/api/members/[id]', 500, Date.now() - startTime)
    return handleAPIError(error)
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()

  try {
    const body = await request.json()
    const validatedData = validateRequestBody(updateMemberSchema, body)

    const member = await prisma.member.update({
      where: { id: params.id },
      data: validatedData
    })

    metrics.apiRequest('PATCH', '/api/members/[id]', 200, Date.now() - startTime)
    metrics.businessEvent('member_updated', { memberId: params.id })
    logger.info('Member updated', { memberId: params.id })

    return NextResponse.json(member)
  } catch (error) {
    metrics.apiRequest('PATCH', '/api/members/[id]', 500, Date.now() - startTime)
    return handleAPIError(error)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()

  try {
    await prisma.member.delete({
      where: { id: params.id }
    })

    metrics.apiRequest('DELETE', '/api/members/[id]', 200, Date.now() - startTime)
    metrics.businessEvent('member_deleted', { memberId: params.id })
    logger.info('Member deleted', { memberId: params.id })

    return NextResponse.json({ success: true })
  } catch (error) {
    metrics.apiRequest('DELETE', '/api/members/[id]', 500, Date.now() - startTime)
    return handleAPIError(error)
  }
}
