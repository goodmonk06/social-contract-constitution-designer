import { NextResponse } from 'next/server'
import { AppError } from './errors'
import { z } from 'zod'
import { logger } from './logger'

export interface APIResponse<T = any> {
  data?: T
  error?: string
  code?: string
  details?: any
}

/**
 * Centralized error handler for API routes
 */
export function handleAPIError(error: unknown): NextResponse<APIResponse> {
  logger.error('API Error:', error)

  // Zod validation errors
  if (error instanceof z.ZodError) {
    return NextResponse.json(
      {
        error: 'Validation error',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(err => ({
          path: err.path.join('.'),
          message: err.message
        }))
      },
      { status: 400 }
    )
  }

  // Custom application errors
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code
      },
      { status: error.statusCode }
    )
  }

  // Prisma errors
  if (error && typeof error === 'object' && 'code' in error) {
    const prismaError = error as any
    if (prismaError.code === 'P2002') {
      return NextResponse.json(
        {
          error: 'A record with this value already exists',
          code: 'DUPLICATE_ERROR'
        },
        { status: 409 }
      )
    }
    if (prismaError.code === 'P2025') {
      return NextResponse.json(
        {
          error: 'Record not found',
          code: 'NOT_FOUND'
        },
        { status: 404 }
      )
    }
  }

  // Generic errors
  if (error instanceof Error) {
    return NextResponse.json(
      {
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }

  // Unknown errors
  return NextResponse.json(
    {
      error: 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR'
    },
    { status: 500 }
  )
}

/**
 * Success response helper
 */
export function successResponse<T>(data: T, status: number = 200): NextResponse<APIResponse<T>> {
  return NextResponse.json({ data }, { status })
}

/**
 * Wraps an async handler with error handling
 */
export function apiHandler<T>(
  handler: () => Promise<NextResponse<APIResponse<T>>>
): Promise<NextResponse<APIResponse<T>>> {
  return handler().catch(handleAPIError)
}
