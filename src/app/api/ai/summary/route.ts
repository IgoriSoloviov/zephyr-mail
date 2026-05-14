import { NextRequest, NextResponse } from 'next/server'
import { summarizeThread } from '@/agents/summary-agent'
import { z } from 'zod'

const RequestSchema = z.object({
  threadText: z.string().min(1).max(50000),
  emailId: z.string(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { threadText, emailId } = RequestSchema.parse(body)
    const result = await summarizeThread(threadText)
    return NextResponse.json({ success: true, emailId, ...result })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to summarize' }, { status: 500 })
  }
}
