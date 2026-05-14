# Spec: Email Ingestion & Normalization

## Normalized Email Schema
```typescript
type Email = {
  id: string              // provider:accountId:messageId
  accountId: string
  provider: 'gmail' | 'office365' | 'imap'
  threadId: string
  from: { name: string; email: string }
  to: { name: string; email: string }[]
  cc?: { name: string; email: string }[]
  subject: string
  snippet: string         // first 200 chars, plain text
  body: string            // full HTML body
  bodyText: string        // plain text version
  date: Date
  isRead: boolean
  isStarred: boolean
  labels: string[]
  hasAttachments: boolean
  attachments?: Attachment[]
  priority?: PriorityScore  // filled by PriorityAgent async
  summary?: string          // filled by SummaryAgent lazy
}
```

## Fetch Strategy
- Initial load: last 50 emails per account
- Pagination: cursor-based (nextPageToken for Gmail, $skip for Graph)
- Refresh: pull every 2min (polling), Gmail push webhooks if available
- Cache: KV with key `emails:{accountId}:{cursor}`, TTL 2min

## Gmail Fetch
- API: `gmail.users.messages.list` → `gmail.users.messages.get` (batch)
- Batch size: 10 messages per batch request
- Labels mapped: INBOX, SENT, TRASH, SPAM, STARRED + custom labels

## MS Graph Fetch
- API: `/me/mailFolders/inbox/messages?$top=50&$select=...`
- Delta query for incremental sync: `/me/mailFolders/inbox/messages/delta`
- Categories mapped to labels

## IMAP Fetch
- Library: `imapflow`
- Fetch: `client.fetch('1:50', { envelope: true, bodyStructure: true, bodyParts: ['TEXT'] })`
- Flags: \Seen, \Flagged, \Deleted mapped to isRead, isStarred, isDeleted
