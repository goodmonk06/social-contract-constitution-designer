import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleAPIError } from '@/lib/api-handler'
import { createMemberSchema, communityIdQuerySchema, validateRequestBody, validateQueryParams } from '@/lib/validation'
import { logger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

export async function GET(request: NextRequest) {
  const startTime = Date.now()

  try {
    const searchParams = Object.fromEntries(request.nextUrl.searchParams)
    const { communityId } = validateQueryParams(communityIdQuerySchema, searchParams)

    const members = await prisma.member.findMany({
      where: { communityId },
      orderBy: { createdAt: 'desc' }
    })

    metrics.apiRequest('GET', '/api/members', 200, Date.now() - startTime)
    logger.info('Members listed', { communityId, count: members.length })

    return NextResponse.json(members)
  } catch (error) {
    metrics.apiRequest('GET', '/api/members', 500, Date.now() - startTime)
    return handleAPIError(error)
  }
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()

  try {
    const body = await request.json()
    const validatedData = validateRequestBody(createMemberSchema, body)

    const member = await prisma.member.create({
      data: validatedData
    })

    metrics.apiRequest('POST', '/api/members', 201, Date.now() - startTime)
    metrics.businessEvent('member_created', {
      memberId: member.id,
      communityId: member.communityId
    })
    logger.info('Member created', {
      memberId: member.id,
      communityId: member.communityId,
      name: member.name
    })

    return NextResponse.json(member, { status: 201 })
  } catch (error) {
    metrics.apiRequest('POST', '/api/members', 500, Date.now() - startTime)
    return handleAPIError(error)
  }
}
