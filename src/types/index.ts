import { z } from 'zod'

// ─── Email Entity ───────────────────────────────────────────
export const EmailAddressSchema = z.object({
  name: z.string(),
  email: z.string().email(),
})

export const AttachmentSchema = z.object({
  id: z.string(),
  filename: z.string(),
  mimeType: z.string(),
  size: z.number(),
})

export const PriorityScoreSchema = z.object({
  score: z.number().min(1).max(10),
  reason: z.string(),
  category: z.enum(['urgent', 'important', 'normal', 'low']),
})

export const EmailSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  provider: z.enum(['gmail', 'office365', 'imap']),
  threadId: z.string(),
  from: EmailAddressSchema,
  to: z.array(EmailAddressSchema),
  cc: z.array(EmailAddressSchema).optional(),
  subject: z.string(),
  snippet: z.string(),
  body: z.string(),
  bodyText: z.string(),
  date: z.coerce.date(),
  isRead: z.boolean(),
  isStarred: z.boolean(),
  labels: z.array(z.string()),
  hasAttachments: z.boolean(),
  attachments: z.array(AttachmentSchema).optional(),
  priority: PriorityScoreSchema.optional(),
  summary: z.string().optional(),
})

export type Email = z.infer<typeof EmailSchema>
export type EmailAddress = z.infer<typeof EmailAddressSchema>
export type PriorityScore = z.infer<typeof PriorityScoreSchema>
export type Attachment = z.infer<typeof AttachmentSchema>

// ─── Account Entity ─────────────────────────────────────────
export const AccountSchema = z.object({
  id: z.string(),
  provider: z.enum(['gmail', 'office365', 'imap']),
  email: z.string().email(),
  displayName: z.string(),
  color: z.string(),
  isConnected: z.boolean().default(true),
})

export type Account = z.infer<typeof AccountSchema>

// ─── AI Agent Response Schemas ───────────────────────────────
export const SummaryResponseSchema = z.object({
  summary: z.string(),
  keyPoints: z.array(z.string()),
  actionRequired: z.boolean(),
  actionDescription: z.string().optional(),
})

export const PriorityResponseSchema = PriorityScoreSchema

export const DraftResponseSchema = z.object({
  subject: z.string(),
  body: z.string(),
  tone: z.string(),
})

export const SearchQuerySchema = z.object({
  keywords: z.array(z.string()),
  from: z.string().optional(),
  dateRange: z.object({
    from: z.string().optional(),
    to: z.string().optional(),
  }).optional(),
  hasAttachment: z.boolean().nullable().optional(),
  isUnread: z.boolean().nullable().optional(),
  labels: z.array(z.string()),
})

export type SummaryResponse = z.infer<typeof SummaryResponseSchema>
export type PriorityResponse = z.infer<typeof PriorityResponseSchema>
export type DraftResponse = z.infer<typeof DraftResponseSchema>
export type SearchQuery = z.infer<typeof SearchQuerySchema>

// ─── UI State Types ──────────────────────────────────────────
export type FilterType = 'all' | 'unread' | 'priority' | 'starred'

export interface InboxState {
  emails: Email[]
  selectedEmailId: string | null
  filter: FilterType
  activeAccountId: string | null
  searchQuery: string
  isLoading: boolean
}
