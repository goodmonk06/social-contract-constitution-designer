import OpenAI from 'openai'
import type { AIAssistanceRequest, AIAssistanceResponse } from '@/types'

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null

export class AIAssistanceService {
  private isAvailable(): boolean {
    return openai !== null
  }

  /**
   * Generate AI-assisted content for constitution drafting
   */
  async generateContent(request: AIAssistanceRequest): Promise<AIAssistanceResponse> {
    if (!this.isAvailable()) {
      throw new Error('AI assistance is not configured. Please set OPENAI_API_KEY.')
    }

    const systemPrompt = this.getSystemPrompt(request.type)
    const userPrompt = this.buildUserPrompt(request)

    try {
      const completion = await openai!.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })

      const generatedText = completion.choices[0]?.message?.content || ''

      return {
        generatedText,
        usage: {
          promptTokens: completion.usage?.prompt_tokens || 0,
          completionTokens: completion.usage?.completion_tokens || 0,
          totalTokens: completion.usage?.total_tokens || 0
        }
      }
    } catch (error) {
      console.error('AI assistance error:', error)
      throw new Error('Failed to generate AI-assisted content')
    }
  }

  /**
   * Generate initial constitution draft
   */
  async generateDraft(description: string): Promise<string> {
    const response = await this.generateContent({
      type: 'draft',
      prompt: description
    })
    return response.generatedText
  }

  /**
   * Suggest improvements to existing content
   */
  async suggestImprovements(content: string, focus?: string): Promise<string> {
    const response = await this.generateContent({
      type: 'improve',
      prompt: focus || 'Improve clarity and structure',
      context: content
    })
    return response.generatedText
  }

  /**
   * Suggest alternative wording
   */
  async suggestAlternative(content: string, intent?: string): Promise<string> {
    const response = await this.generateContent({
      type: 'suggest',
      prompt: intent || 'Suggest alternative wording',
      context: content
    })
    return response.generatedText
  }

  /**
   * Get system prompt based on request type
   */
  private getSystemPrompt(type: 'draft' | 'suggest' | 'improve'): string {
    const prompts = {
      draft: `You are an expert in drafting community constitutions and social contracts.
Your role is to help communities articulate their values, principles, and governance structures.
Create clear, comprehensive, and well-structured constitutional documents.
Use markdown formatting with appropriate headings and sections.
Focus on:
- Core principles and values
- Rights and responsibilities
- Decision-making processes
- Conflict resolution mechanisms
- Amendment procedures`,

      suggest: `You are an expert editor specializing in constitutional and governance documents.
Suggest alternative wordings that are clearer, more precise, and more inclusive.
Maintain the original intent while improving clarity and impact.
Consider legal precision, accessibility, and inclusivity in your suggestions.`,

      improve: `You are an expert in improving constitutional and governance documents.
Analyze the provided content and suggest specific improvements for:
- Clarity and readability
- Logical structure and flow
- Completeness and coverage
- Precision and unambiguity
- Inclusivity and fairness
Provide specific, actionable suggestions with explanations.`
    }

    return prompts[type]
  }

  /**
   * Build user prompt from request
   */
  private buildUserPrompt(request: AIAssistanceRequest): string {
    if (request.type === 'draft') {
      return `Create a constitution draft based on this description:\n\n${request.prompt}\n\nProvide a well-structured markdown document with appropriate sections.`
    }

    if (request.context) {
      return `${request.prompt}\n\nCurrent content:\n\`\`\`\n${request.context}\n\`\`\``
    }

    return request.prompt
  }

  /**
   * Check if AI assistance is available
   */
  static isConfigured(): boolean {
    return process.env.OPENAI_API_KEY !== undefined && process.env.OPENAI_API_KEY !== ''
  }
}

export const aiAssistanceService = new AIAssistanceService()
