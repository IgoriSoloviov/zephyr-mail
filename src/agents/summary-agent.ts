import Anthropic from '@anthropic-ai/sdk'
import { SummaryResponseSchema, type SummaryResponse } from '@/types'

const client = new Anthropic()

const SYSTEM_PROMPT = `You are an expert email summarizer. Be concise and extract the essence.
Always respond with valid JSON matching the schema exactly. No markdown, no explanation.`

export async function summarizeThread(threadText: string): Promise<SummaryResponse> {
  // Truncate to ~8000 tokens (~32000 chars)
  const truncated = threadText.slice(0, 32000)

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 500,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Summarize this email thread:\n\n${truncated}\n\nRespond with JSON:\n{\n  "summary": "2-3 sentence TL;DR",\n  "keyPoints": ["point 1", "point 2"],\n  "actionRequired": true/false,\n  "actionDescription": "what action is needed (if actionRequired is true)"\n}`,
      },
    ],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  const cleaned = text.replace(/```json|```/g, '').trim()
  const parsed = JSON.parse(cleaned)
  return SummaryResponseSchema.parse(parsed)
}
