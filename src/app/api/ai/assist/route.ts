import { NextRequest, NextResponse } from 'next/server'
import { aiAssistanceService, AIAssistanceService } from '@/services/ai-assistance.service'
import { AppError } from '@/lib/errors'
import type { AIAssistanceRequest } from '@/types'

export async function POST(request: NextRequest) {
  try {
    // Check if AI is configured
    if (!AIAssistanceService.isConfigured()) {
      return NextResponse.json(
        { error: 'AI assistance is not configured. Please set OPENAI_API_KEY in environment variables.' },
        { status: 503 }
      )
    }

    const body: AIAssistanceRequest = await request.json()

    // Basic validation
    if (!body.prompt || !body.type) {
      return NextResponse.json(
        { error: 'Missing required fields: prompt and type' },
        { status: 400 }
      )
    }

    if (!['draft', 'suggest', 'improve'].includes(body.type)) {
      return NextResponse.json(
        { error: 'Invalid type. Must be: draft, suggest, or improve' },
        { status: 400 }
      )
    }

    const result = await aiAssistanceService.generateContent(body)

    return NextResponse.json(result)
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
