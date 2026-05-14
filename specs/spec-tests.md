# Spec: Test Plan

## Unit Tests (Vitest)

### Agents
- SummaryAgent: mock Anthropic → verify output schema, test truncation logic
- PriorityAgent: mock Anthropic → test score range 1-10, test category mapping
- DraftAgent: mock Anthropic → verify JSON output, test tone parameter passing
- SearchAgent: mock Anthropic → verify structured output parsing

### Skills
- gmail-fetch: mock googleapis → verify normalization, pagination
- msgraph-fetch: mock @microsoft/microsoft-graph-client → verify normalization
- imap-fetch: mock imapflow → verify flag mapping, encoding handling

### Utilities
- email normalizer: test all 3 providers → same Email schema
- token encryption/decryption roundtrip
- Zod schema validation for all API responses

## E2E Tests (Playwright)

### Auth Flow
1. Visit / → redirected to /login
2. Click "Connect Gmail" → OAuth mock → redirected to /inbox
3. Inbox shows emails

### Core Email Flow
1. Login → inbox loads with emails
2. Click email → thread opens, marked as read
3. AI Summary appears (mocked AI response)
4. Click Reply → compose box opens
5. Click "AI Draft" → draft pre-filled
6. Click Send → success toast

### Search Flow
1. Click search → search bar focused
2. Type query → results appear after debounce
3. Click result → thread opens

## Coverage Targets
- Agents: 90%
- Skills: 80%
- API routes: 75%
- UI components: 60% (critical paths only)
