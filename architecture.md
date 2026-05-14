# Zephyr AI Email Client — Architecture

## Overview
Zephyr is an AI-first universal email PWA. Users connect Gmail, Office 365, and IMAP accounts into a single unified inbox. Claude powers summaries, reply drafts, and priority scoring. Deployed on Vercel Edge.

---

## System Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (PWA)                          │
│  Next.js 14 · TypeScript · Tailwind · Framer Motion         │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────┐  │
│  │ Unified  │  │ Compose  │  │  Thread  │  │  Search   │  │
│  │  Inbox   │  │  /Reply  │  │   View   │  │   Panel   │  │
│  └──────────┘  └──────────┘  └──────────┘  └───────────┘  │
│           │           │            │               │        │
│           └───────────┴────────────┴───────────────┘        │
│                             │                               │
│                      API Layer (SWR)                         │
└─────────────────────────────┼───────────────────────────────┘
                              │ HTTPS
┌─────────────────────────────▼───────────────────────────────┐
│                  NEXT.JS API ROUTES (Edge)                   │
│                                                             │
│  /api/auth        /api/emails       /api/ai                 │
│  NextAuth.js      IngestAgent       SummaryAgent            │
│  OAuth2 + IMAP    PriorityAgent     DraftAgent              │
│                   SearchAgent                               │
└──────┬──────────────────┬────────────────────┬──────────────┘
       │                  │                    │
┌──────▼──────┐  ┌────────▼────────┐  ┌───────▼──────────────┐
│  PROVIDERS  │  │    STORAGE      │  │   ANTHROPIC API      │
│             │  │                 │  │                      │
│ Gmail API   │  │ Vercel KV       │  │ claude-sonnet-4-     │
│ MS Graph    │  │ (sessions,      │  │ 20250514             │
│ IMAP/SMTP   │  │  email cache)   │  │                      │
│             │  │ Vercel Postgres │  │ Agents:              │
│             │  │ (metadata,      │  │ • SummaryAgent       │
│             │  │  priority scores│  │ • PriorityAgent      │
│             │  │  user prefs)    │  │ • DraftAgent         │
│             │  │                 │  │ • SearchAgent        │
└─────────────┘  └─────────────────┘  └──────────────────────┘
```

---

## Data Flow

### Email Ingest
```
User Login → NextAuth OAuth → IngestAgent → normalize() → KV cache → UI render
                                    ↓
                            PriorityAgent scores each email (async)
```

### AI Features (lazy, non-blocking)
```
Open Thread → check KV cache → miss → SummaryAgent → store → render
Click Reply → DraftAgent (with thread context) → pre-fill compose
Search query → SearchAgent (NL → structured) → ranked results
```

---

## Key Design Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Framework | Next.js 14 App Router | Server components + Edge API = fast |
| AI model | Claude claude-sonnet-4-20250514 | Best instruction following for structured output |
| Session | NextAuth + KV | Handles OAuth token refresh automatically |
| Email cache | Vercel KV (Redis) | Sub-ms reads, perfect for inbox lists |
| IMAP | `imapflow` library | Modern, promise-based, battle-tested |
| PWA | next-pwa + Workbox | Service worker with stale-while-revalidate |
| Offline | Cache top 50 emails per account | Good UX without complexity |

---

## Multi-Account Architecture

Each account stored as:
```typescript
type Account = {
  id: string
  provider: 'gmail' | 'office365' | 'imap'
  email: string
  tokens: EncryptedTokens   // stored in KV, never in DB plain text
  displayName: string
  color: string             // for unified inbox color coding
}
```

Unified inbox merges all accounts, sorted by date. Account filter pill at top.

---

## AI Agent Orchestration

Agents are stateless functions called from API routes. No message queue — hooks invoke agents directly with circuit-breaker pattern (if AI is down, degrade gracefully).

```
PriorityAgent prompt:
  System: "You are an email priority classifier..."
  User: { from, subject, snippet, senderHistory }
  Output schema: { score: 1-10, reason: string, category: string }
  Validated with Zod before storing
```

All agent outputs cached in KV with 24h TTL. Re-scored on meaningful thread updates.

---

## PWA & Mobile

- Manifest with icons, theme color, display: standalone
- Service worker caches: app shell (forever), email list (5min), thread content (1hr)
- Touch targets: min 44×44px, swipe gestures (left=archive, right=mark read)
- Bottom nav on mobile, sidebar on desktop (responsive at 768px breakpoint)

---

## Security

- OAuth tokens AES-256 encrypted in KV (key from env)
- IMAP passwords encrypted, never logged
- CSP headers on all routes
- Rate limiting on AI endpoints (10 req/min per user)
- No email content stored in Postgres — only metadata (id, from, subject, date, priority score)

---

## Testing Strategy

- **Unit**: Vitest — all agent logic with mocked Anthropic + provider APIs
- **Integration**: API route tests with mock accounts
- **E2E**: Playwright — full login → read email → AI summary flow
- **Target**: 80% unit coverage on agents and skills
