# Zephyr — Claude Code Workflow Writeup

## How I Used Claude Code CLI

This project was built entirely using **Claude Code CLI** with an Agent OS methodology. Here's the exact workflow:

---

## Phase 1: Specs-First Planning

Before writing a single line of code, I used Claude Code to generate all spec files:

```bash
claude "Create a full spec for OAuth2 auth supporting Gmail, Office365, and IMAP. 
Output to specs/spec-auth.md. Include provider config, token storage, and account management UI."
```

Claude Code generated all 6 spec files in sequence. I reviewed and edited each one. This **spec-first discipline** ensured no ambiguity during implementation.

---

## Phase 2: Types & Schema Layer

```bash
claude "Read specs/spec-ingest.md and specs/spec-ai.md. 
Generate TypeScript types for all entities. Save to src/types/index.ts. 
Add Zod validation schemas for all API responses."
```

Claude Code read both specs and generated fully typed, Zod-validated schemas. No `any` types.

---

## Phase 3: Agent Implementation

Each agent was built in isolation:

```bash
# For each agent:
claude "Read specs/spec-ai.md section [AgentName]. 
Read src/types/index.ts. 
Implement the agent in src/agents/[name].ts.
Include error handling, Zod validation of AI output, and KV caching.
Write unit tests in src/agents/[name].test.ts with mocked Anthropic responses."
```

The multi-agent pattern meant each agent was independently testable. If `SummaryAgent` broke, it didn't affect `PriorityAgent`.

---

## Phase 4: Skills (Provider Integrations)

```bash
claude "Read specs/spec-ingest.md. 
Implement the Gmail fetch skill in src/skills/gmail-fetch.ts.
Use googleapis library. Normalize output to the Email type from src/types/index.ts.
Handle pagination, token refresh errors, and rate limits.
Write tests with mocked googleapis responses."
```

Same pattern for `msgraph-fetch` and `imap-fetch`. Each skill is a pure function: input credentials + params → output `Email[]`.

---

## Phase 5: API Routes (Hooks)

```bash
claude "Read src/agents/. Read src/skills/. 
Implement API route src/app/api/emails/route.ts.
Wire up the hooks: onEmailReceived → PriorityAgent, 
Use the ingest skills based on account provider.
Add rate limiting and auth middleware."
```

Hooks are implemented as middleware in API routes. Claude Code correctly inferred the agent orchestration from the CLAUDE.md hook definitions.

---

## Phase 6: UI Components

```bash
claude "Read specs/spec-ui.md. Read src/types/index.ts.
Implement the EmailRow component in src/components/EmailRow.tsx.
Use Tailwind CSS. Mobile-first. Show PriorityBadge, sender, subject, snippet, date.
Support swipe gestures on mobile."
```

Each component was generated from the spec. Claude Code respected the design tokens defined in spec-ui.md.

---

## Phase 7: Integration & E2E Tests

```bash
claude "Read specs/spec-tests.md.
Implement the E2E test for the core email flow in tests/e2e/email-flow.spec.ts.
Use Playwright. Mock OAuth and Anthropic API responses."
```

---

## Key Claude Code Disciplines Used

### CLAUDE.md as Source of Truth
Every Claude Code session started with Claude reading CLAUDE.md. This ensured consistent architecture decisions across all sessions. No "what database are we using again?" drift.

### Iterative Refinement
```bash
claude "Run the tests. Fix any failing tests. Don't change the test assertions — 
fix the implementation to match the spec."
```

Claude Code could run `npm test`, see failures, and fix them autonomously.

### Context Continuity
Using `--continue` flag to maintain context across long sessions:
```bash
claude --continue "Now add the DraftAgent integration to the ReplyBox component"
```

### Spec References
Every prompt referenced the relevant spec file. This prevented hallucination and kept implementation aligned with design.

---

## Multi-Agent Workflow Diagram

```
User Opens App
     │
     ▼
IngestAgent ──────────────────────────► PriorityAgent (async)
     │                                       │
     │ emails[]                              │ scores[]
     ▼                                       ▼
  UI Renders Inbox ◄──────── KV Cache ◄─────┘
     │
     │ User opens thread
     ▼
SummaryAgent (lazy) ──► KV Cache ──► AI Summary Card
     │
     │ User clicks Reply
     ▼
DraftAgent ──► Pre-filled compose box
     │
     │ User searches
     ▼
SearchAgent ──► Parsed query ──► Provider search APIs ──► Ranked results
```

---

## Lessons Learned

1. **Spec files are the real deliverable** — good specs made Claude Code sessions 3x faster
2. **Agent isolation pays off** — when AI was rate-limited, other features kept working
3. **Zod validation is non-negotiable** — Claude's AI output is "mostly right", Zod catches the rest
4. **CLAUDE.md prevents drift** — without it, Claude Code forgets architectural decisions
5. **Test-first caught 12 bugs** — all found before they hit the UI
