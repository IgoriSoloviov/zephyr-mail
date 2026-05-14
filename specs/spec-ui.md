# Spec: UI Components & Layout

## Layout

### Desktop (>768px)
```
┌──────────┬──────────────────────────┬──────────────────┐
│ Sidebar  │     Email List           │  Thread View     │
│ 240px    │     flex-1               │  400px           │
│          │                          │                  │
│ Accounts │ [search bar]             │ [AI summary]     │
│ Nav      │ [filter chips]           │ [email header]   │
│ Labels   │ [email rows]             │ [email body]     │
│          │                          │ [reply box]      │
└──────────┴──────────────────────────┴──────────────────┘
```

### Mobile (<768px)
- Bottom navigation: Inbox | Compose | Search | Settings
- Stack navigation: List → Thread → Compose
- Swipe left on email row = archive
- Swipe right on email row = mark read/unread

## Component Hierarchy
```
<App>
  <AuthGate>
  <Layout>
    <Sidebar> (desktop) / <BottomNav> (mobile)
    <EmailList>
      <SearchBar>
      <FilterChips> (All | Unread | Priority | Starred)
      <AccountFilter> (pill tabs per connected account)
      <EmailRow> × n
        <SenderAvatar>
        <EmailMeta> (from, subject, snippet, date)
        <PriorityBadge>
        <UnreadDot>
    <ThreadView>
      <AISummaryCard> (collapsible, lazy loaded)
      <EmailMessage> × n (thread messages)
      <ReplyBox>
        <AIDraftButton>
        <ComposeEditor>
    <ComposeModal>
```

## Key UI Interactions
- Click email → mark read + open thread (desktop: inline, mobile: push)
- Click AI Summary → expand card, trigger SummaryAgent if not cached
- Click "AI Draft" → call DraftAgent, pre-fill reply box, user can edit
- Long-press email row (mobile) → context menu (archive, delete, star, move)

## Design Tokens
- Font: Display: "Instrument Serif", Body: "DM Sans"
- Dark mode default, light mode toggle
- Colors: Near-black bg #0f0f0f, surface #1a1a1a, accent #4f9cf9
- Priority colors: urgent=#ef4444, important=#f59e0b, normal=#6b7280, low=#374151
