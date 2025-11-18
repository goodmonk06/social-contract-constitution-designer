import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleAPIError } from '@/lib/api-handler'
import { updateCommunitySchema, validateRequestBody } from '@/lib/validation'
import { NotFoundError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { metrics } from '@/lib/metrics'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()

  try {
    const community = await prisma.community.findUnique({
      where: { id: params.id },
      include: {
        members: {
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        constitutions: {
          orderBy: { version: 'desc' },
          take: 5,
          select: {
            id: true,
            title: true,
            version: true,
            status: true,
            createdAt: true,
            activatedAt: true
          }
        },
        _count: {
          select: {
            members: true,
            constitutions: true
          }
        }
      }
    })

    if (!community) {
      throw new NotFoundError('Community', params.id)
    }

    metrics.apiRequest('GET', '/api/communities/[id]', 200, Date.now() - startTime)
    logger.info('Community retrieved', { communityId: params.id })

    return NextResponse.json(community)
  } catch (error) {
    metrics.apiRequest('GET', '/api/communities/[id]', 500, Date.now() - startTime)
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
    const validatedData = validateRequestBody(updateCommunitySchema, body)

    const community = await prisma.community.update({
      where: { id: params.id },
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

    metrics.apiRequest('PATCH', '/api/communities/[id]', 200, Date.now() - startTime)
    metrics.businessEvent('community_updated', { communityId: params.id })
    logger.info('Community updated', { communityId: params.id })

    return NextResponse.json(community)
  } catch (error) {
    metrics.apiRequest('PATCH', '/api/communities/[id]', 500, Date.now() - startTime)
    return handleAPIError(error)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now()

  try {
    await prisma.community.delete({
      where: { id: params.id }
    })

    metrics.apiRequest('DELETE', '/api/communities/[id]', 200, Date.now() - startTime)
    metrics.businessEvent('community_deleted', { communityId: params.id })
    logger.info('Community deleted', { communityId: params.id })

    return NextResponse.json({ success: true })
  } catch (error) {
    metrics.apiRequest('DELETE', '/api/communities/[id]', 500, Date.now() - startTime)
    return handleAPIError(error)
  }
}
