# CLAUDE.md — Zephyr AI Email Client

## Project Overview
Zephyr is an AI-first universal email PWA supporting Gmail, Office 365, and IMAP (Yahoo, AOL, custom). Built with Next.js 14, deployed on Vercel. All AI features powered by Claude claude-sonnet-4-20250514 via Anthropic API.

## Architecture Principles
- **AI-first**: Every feature has an AI-enhanced version. Summaries, reply drafts, and prioritization are core, not add-ons.
- **Multi-agent**: Separate agents for ingestion, summarization, prioritization, and drafting.
- **Specs-driven**: All features are spec'd before implementation. No cowboy coding.
- **PWA-first**: Mobile-ready, installable, works offline for cached emails.
- **Zero lock-in**: Standard OAuth2 + IMAP, no proprietary APIs except AI layer.

## Tech Stack
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion
- **Backend**: Next.js API Routes (Edge where possible)
- **Auth**: NextAuth.js (Gmail OAuth2, Office 365 OAuth2), nodemailer (IMAP)
- **AI**: Anthropic Claude API (claude-sonnet-4-20250514)
- **Storage**: Vercel KV (Redis) for sessions/cache, Vercel Postgres for metadata
- **Testing**: Vitest + Playwright (E2E)
- **Deploy**: Vercel

## Agent Definitions

### 1. IngestAgent
- **Role**: Fetches and normalizes emails from Gmail API, MS Graph API, and IMAP
- **Input**: Account credentials + folder + pagination cursor
- **Output**: Normalized `Email[]` objects
- **Skills**: `gmail-fetch`, `msgraph-fetch`, `imap-fetch`
- **Trigger**: On login, on manual refresh, on webhook (Gmail push)

### 2. SummaryAgent
- **Role**: Summarizes email threads into 2-3 sentence TL;DR
- **Input**: Full email thread text
- **Output**: `{ summary: string, keyPoints: string[], actionRequired: boolean }`
- **Skills**: `summarize-thread`
- **Trigger**: On email open (lazy), batch pre-warm for top-10 priority emails

### 3. PriorityAgent
- **Role**: Scores emails 1-10 for urgency and importance
- **Input**: Email metadata + body snippet + sender history
- **Output**: `{ score: number, reason: string, category: 'urgent'|'important'|'normal'|'low' }`
- **Skills**: `score-email`
- **Trigger**: On ingest, updates cache

### 4. DraftAgent
- **Role**: Generates reply/forward drafts based on context
- **Input**: Original email + user's tone preference + brief instructions
- **Output**: `{ subject: string, body: string, tone: string }`
- **Skills**: `draft-reply`, `draft-forward`
- **Trigger**: On user clicking "AI Draft" button

### 5. SearchAgent
- **Role**: Natural language search across all accounts
- **Input**: User query string
- **Output**: Ranked `Email[]` with relevance scores
- **Skills**: `semantic-search`
- **Trigger**: On search query

## Skills

| Skill | File | Description |
|-------|------|-------------|
| `gmail-fetch` | `skills/gmail-fetch.ts` | Gmail API v1 email fetcher |
| `msgraph-fetch` | `skills/msgraph-fetch.ts` | MS Graph API email fetcher |
| `imap-fetch` | `skills/imap-fetch.ts` | IMAP/SMTP email fetcher |
| `summarize-thread` | `skills/summarize-thread.ts` | Claude summarization |
| `score-email` | `skills/score-email.ts` | Claude priority scoring |
| `draft-reply` | `skills/draft-reply.ts` | Claude reply drafting |
| `draft-forward` | `skills/draft-forward.ts` | Claude forward drafting |
| `semantic-search` | `skills/semantic-search.ts` | NL search via Claude |

## Hooks

| Hook | Trigger | Action |
|------|---------|--------|
| `onEmailReceived` | New email ingested | → PriorityAgent scores it |
| `onThreadOpen` | User opens thread | → SummaryAgent summarizes (if not cached) |
| `onReplyClick` | User clicks Reply | → DraftAgent pre-generates draft |
| `onSearchInput` | User types in search | → SearchAgent after 400ms debounce |

## Plugins

| Plugin | Description |
|--------|-------------|
| `unsubscribe-detector` | Detects and surfaces unsubscribe links |
| `calendar-detector` | Detects meeting invites, surfaces Accept/Decline |
| `attachment-previewer` | Inline attachment preview |

## Spec Files (in /specs/)
- `spec-auth.md` — OAuth2 flows, IMAP credential storage
- `spec-ingest.md` — Email fetching, normalization, pagination
- `spec-ui.md` — Component hierarchy, mobile breakpoints
- `spec-ai.md` — Agent prompts, response schemas
- `spec-pwa.md` — Service worker, offline cache strategy
- `spec-tests.md` — Test plan, coverage targets

## Development Commands
```bash
npm run dev          # Start local dev server
npm run test         # Run Vitest unit tests
npm run test:e2e     # Run Playwright E2E tests
npm run build        # Production build
npm run lint         # ESLint + TypeScript check
```

## Environment Variables
```
ANTHROPIC_API_KEY=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
AZURE_CLIENT_ID=
AZURE_CLIENT_SECRET=
AZURE_TENANT_ID=
KV_REST_API_URL=
KV_REST_API_TOKEN=
POSTGRES_URL=
```

## Code Standards
- All API responses typed with Zod schemas
- All agent calls wrapped in try/catch with graceful degradation
- AI features are progressive enhancement — app works without them
- Mobile-first CSS, min touch target 44px
- No `any` types. Strict TypeScript.
- Every agent has unit tests with mocked AI responses

## Workflow
1. Read spec → 2. Write types → 3. Write tests → 4. Implement → 5. Verify tests pass → 6. Deploy
