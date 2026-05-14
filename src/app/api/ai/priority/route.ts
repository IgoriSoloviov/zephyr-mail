import { NextRequest, NextResponse } from 'next/server'
import { scoreEmail } from '@/agents/priority-agent'
import { z } from 'zod'

const RequestSchema = z.object({
  from: z.string(),
  subject: z.string(),
  snippet: z.string(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const input = RequestSchema.parse(body)
    const result = await scoreEmail(input)
    return NextResponse.json({ success: true, ...result })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to score' }, { status: 500 })
  }
}
