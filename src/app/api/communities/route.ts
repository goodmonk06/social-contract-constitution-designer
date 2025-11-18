import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleAPIError } from '@/lib/api-handler'
import { createCommunitySchema, validateRequestBody } from '@/lib/validation'
import { logger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

export async function GET(request: NextRequest) {
  const startTime = Date.now()

  try {
    const communities = await prisma.community.findMany({
      include: {
        _count: {
          select: {
            members: true,
            constitutions: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    metrics.apiRequest('GET', '/api/communities', 200, Date.now() - startTime)
    logger.info('Communities listed', { count: communities.length })

    return NextResponse.json(communities)
  } catch (error) {
    metrics.apiRequest('GET', '/api/communities', 500, Date.now() - startTime)
    return handleAPIError(error)
  }
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()

  try {
    const body = await request.json()
    const validatedData = validateRequestBody(createCommunitySchema, body)

    const community = await prisma.community.create({
      data: validatedData,
      include: {
        _count: {
          select: {
            members: true,
            constitutions: true
          }
        }
      }
    })

    metrics.apiRequest('POST', '/api/communities', 201, Date.now() - startTime)
    metrics.businessEvent('community_created', { communityId: community.id })
    logger.info('Community created', { communityId: community.id, name: community.name })

    return NextResponse.json(community, { status: 201 })
  } catch (error) {
    metrics.apiRequest('POST', '/api/communities', 500, Date.now() - startTime)
    return handleAPIError(error)
  }
}
