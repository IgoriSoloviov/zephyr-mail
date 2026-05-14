import Anthropic from '@anthropic-ai/sdk'
import { DraftResponseSchema, type DraftResponse } from '@/types'

const client = new Anthropic()

const SYSTEM_PROMPT = `You are an expert email writer. Write replies that sound natural and human.
Match the tone requested. Keep it concise unless asked for detail.
Always respond with valid JSON only. No markdown in the JSON itself.`

export type ToneType = 'professional' | 'casual' | 'friendly' | 'brief'

interface DraftInput {
  originalEmail: string
  originalSubject: string
  tone: ToneType
  instruction?: string
}

export async function draftReply(input: DraftInput): Promise<DraftResponse> {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Write a reply to this email:

<original>
${input.originalEmail.slice(0, 4000)}
</original>

Tone: ${input.tone}
${input.instruction ? `Instructions: ${input.instruction}` : ''}

Respond with JSON:
{
  "subject": "Re: ${input.originalSubject}",
  "body": "the reply body as plain text",
  "tone": "tone you used"
}`,
      },
    ],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  const cleaned = text.replace(/```json|```/g, '').trim()
  const parsed = JSON.parse(cleaned)
  return DraftResponseSchema.parse(parsed)
}
