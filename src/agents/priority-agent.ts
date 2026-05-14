import Anthropic from '@anthropic-ai/sdk'
import { PriorityResponseSchema, type PriorityResponse } from '@/types'

const client = new Anthropic()

const SYSTEM_PROMPT = `You are an email priority classifier. Score emails for a busy professional.
Score 1-10: 10=urgent/critical action needed today, 1=newsletter/automated/spam.
Consider: sender importance, deadline language, direct question, action required.
Always respond with valid JSON only. No markdown, no explanation.`

interface EmailMeta {
  from: string
  subject: string
  snippet: string
  senderHistory?: string
}

export async function scoreEmail(email: EmailMeta): Promise<PriorityResponse> {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 150,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Score this email:
From: ${email.from}
Subject: ${email.subject}
Snippet: ${email.snippet.slice(0, 500)}
${email.senderHistory ? `Sender history: ${email.senderHistory}` : ''}

Respond with JSON: {"score": 7, "reason": "one sentence", "category": "urgent|important|normal|low"}`,
      },
    ],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  const cleaned = text.replace(/```json|```/g, '').trim()
  const parsed = JSON.parse(cleaned)
  return PriorityResponseSchema.parse(parsed)
}

export async function scoreBatch(emails: EmailMeta[]): Promise<PriorityResponse[]> {
  return Promise.all(emails.map(e => scoreEmail(e).catch(() => ({
    score: 5,
    reason: 'Could not score',
    category: 'normal' as const,
  }))))
}
