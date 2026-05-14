import Anthropic from '@anthropic-ai/sdk'
import { SearchQuerySchema, type SearchQuery } from '@/types'

const client = new Anthropic()

const SYSTEM_PROMPT = `You are a search query parser for an email client.
Convert natural language to structured search parameters.
Always respond with valid JSON only.`

export async function parseSearchQuery(query: string): Promise<SearchQuery> {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 200,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Parse this email search query: "${query}"

Respond with JSON:
{
  "keywords": ["word1"],
  "from": "email or name if specified, else omit",
  "dateRange": { "from": "ISO date or omit", "to": "ISO date or omit" },
  "hasAttachment": null,
  "isUnread": null,
  "labels": []
}`,
      },
    ],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  const cleaned = text.replace(/```json|```/g, '').trim()
  const parsed = JSON.parse(cleaned)
  return SearchQuerySchema.parse(parsed)
}
