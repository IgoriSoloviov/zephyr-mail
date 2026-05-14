import { NextRequest, NextResponse } from 'next/server'
import { draftReply } from '@/agents/draft-agent'
import { z } from 'zod'

const RequestSchema = z.object({
  originalEmail: z.string(),
  originalSubject: z.string(),
  tone: z.enum(['professional', 'casual', 'friendly', 'brief']).default('professional'),
  instruction: z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const input = RequestSchema.parse(body)
    const result = await draftReply(input)
    return NextResponse.json({ success: true, ...result })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to draft' }, { status: 500 })
  }
}
